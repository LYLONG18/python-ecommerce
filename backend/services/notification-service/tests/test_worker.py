from datetime import timedelta
from unittest.mock import patch

from django.test import TestCase
from django.utils import timezone

from apps.notifications.management.commands import notification_worker as worker
from apps.notifications.models import Notification


class WorkerTests(TestCase):
    def setUp(self):
        self.job = Notification.objects.create(recipient="123", message="Ready")

    @patch.dict("os.environ", {}, clear=True)
    def test_missing_provider_keeps_job_pending(self):
        self.assertFalse(worker.process_one())
        self.job.refresh_from_db()
        self.assertEqual(self.job.status, "PENDING")
        self.assertEqual(self.job.retry_count, 0)

    @patch.dict("os.environ", TELEGRAM_BOT_TOKEN="fake")
    @patch.object(worker.requests, "post")
    def test_success_delivered_once(self, post):
        post.return_value.json.return_value = {"ok": True}
        self.assertTrue(worker.process_one())
        self.assertFalse(worker.process_one())
        post.assert_called_once()
        self.job.refresh_from_db()
        self.assertEqual(self.job.status, "SENT")
        self.assertIsNotNone(self.job.sent_at)

    @patch.dict("os.environ", TELEGRAM_BOT_TOKEN="fake")
    @patch.object(worker, "deliver", side_effect=RuntimeError("private provider details"))
    def test_failure_backs_off_then_stops(self, deliver):
        for _ in range(3):
            self.assertTrue(worker.process_one())
            self.assertFalse(worker.process_one())
            Notification.objects.update(updated_at=timezone.now() - timedelta(minutes=2))
        self.assertFalse(worker.process_one())
        self.job.refresh_from_db()
        self.assertEqual(self.job.status, "FAILED")
        self.assertEqual(self.job.retry_count, 3)
        self.assertEqual(self.job.error_message, "RuntimeError")
