"""Consume the notification table as a durable, at-least-once queue."""
import os
import time
from datetime import timedelta

import requests
from django.core.mail import get_connection, send_mail
from django.core.management.base import BaseCommand
from django.core.validators import validate_email
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from apps.notifications.models import Notification


def enabled_channels():
    env = os.environ
    if env.get("TELEGRAM_BOT_TOKEN"):
        yield "TELEGRAM"
    if all(env.get(k) for k in ("SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD")):
        yield "EMAIL"


def deliver(job):
    env = os.environ
    if job.channel == "TELEGRAM":
        response = requests.post(
            f"https://api.telegram.org/bot{env['TELEGRAM_BOT_TOKEN']}/sendMessage",
            json={"chat_id": job.recipient or env.get("TELEGRAM_CHAT_ID"), "text": job.message},
            timeout=10,
        )
        response.raise_for_status()
        if not response.json().get("ok"):
            raise RuntimeError("Telegram rejected notification")
    else:
        validate_email(job.recipient)
        port = int(env.get("SMTP_PORT") or "587")
        with get_connection(
            host=env["SMTP_HOST"], port=port, username=env["SMTP_USER"],
            password=env["SMTP_PASSWORD"], use_tls=port != 465,
            use_ssl=port == 465, timeout=10,
        ) as smtp:
            if not send_mail(job.subject, job.message, env["SMTP_USER"],
                             [job.recipient], connection=smtp):
                raise RuntimeError("SMTP rejected notification")


@transaction.atomic
def process_one():
    # Keep the row locked until delivery finishes. A crash releases it for retry.
    job = (Notification.objects.select_for_update(skip_locked=True)
           .filter(status="PENDING", channel__in=list(enabled_channels()))
           .filter(Q(retry_count=0) | Q(updated_at__lte=timezone.now() - timedelta(minutes=1)))
           .order_by("created_at").first())
    if not job:
        return False
    try:
        deliver(job)
    except Exception as error:
        # Provider exceptions may contain API tokens. Persist only the error type.
        job.error_message = type(error).__name__
        job.retry_count += 1
        if job.retry_count >= 3:
            job.status = "FAILED"
    else:
        job.status = "SENT"
        job.sent_at = timezone.now()
        job.error_message = ""
    job.save(update_fields=["status", "sent_at", "retry_count", "updated_at", "error_message"])
    return True


class Command(BaseCommand):
    help = "Deliver queued email and Telegram notifications."

    def add_arguments(self, parser):
        parser.add_argument("--once", action="store_true", help="Process at most one job and exit")

    def handle(self, *args, **options):
        channels = ", ".join(enabled_channels()) or "none configured, leaving jobs pending"
        self.stdout.write(f"Notification worker channels: {channels}")
        while True:
            processed = process_one()
            if options["once"]:
                return
            if not processed:
                time.sleep(5)
