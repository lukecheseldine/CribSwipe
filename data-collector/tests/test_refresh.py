"""Listings stay while they are on the search page, and leave when they are not."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from collector import store  # noqa: E402
from main import removes_missing_listings  # noqa: E402


def hit(listing_id: str) -> dict:
    return {
        "id": listing_id,
        "url": f"https://www.craigslist.org/view/d/unit/{listing_id}",
        "title": "One bedroom",
        "price_cad": 2000,
        "city": "Vancouver",
    }


class RefreshTest(unittest.TestCase):
    def setUp(self) -> None:
        self.conn = store.connect(":memory:")

    def test_full_sweep_is_required_before_anything_is_deleted(self) -> None:
        self.assertTrue(removes_missing_listings(None, 3))
        self.assertFalse(removes_missing_listings(10, 3))
        self.assertFalse(removes_missing_listings(None, 0))

    def test_a_listing_missing_from_the_sweep_is_deleted_with_its_photos(self) -> None:
        store.record_search_hit(self.conn, hit("gone"))
        self.conn.execute(
            "INSERT INTO photos (listing_id, position, url) VALUES ('gone', 0, 'https://img.example/a.jpg')"
        )
        self.conn.execute("UPDATE listings SET last_seen = '2000-01-01 00:00:00' WHERE id = 'gone'")
        store.record_search_hit(self.conn, hit("here"))

        removed = store.drop_stale(self.conn, "2001-01-01 00:00:00")

        self.assertEqual(removed, 1)
        self.assertIsNone(self.conn.execute("SELECT id FROM listings WHERE id = 'gone'").fetchone())
        self.assertIsNone(self.conn.execute("SELECT listing_id FROM photos WHERE listing_id = 'gone'").fetchone())
        self.assertEqual(self.conn.execute("SELECT id FROM listings WHERE id = 'here'").fetchone()["id"], "here")

    def test_a_live_repost_survives_when_its_original_is_gone(self) -> None:
        store.record_search_hit(self.conn, hit("original"))
        store.record_search_hit(self.conn, hit("repost"))
        self.conn.execute("UPDATE listings SET canonical_id = 'original' WHERE id = 'repost'")
        self.conn.execute("UPDATE listings SET last_seen = '2000-01-01 00:00:00' WHERE id = 'original'")

        store.drop_stale(self.conn, "2001-01-01 00:00:00")

        row = self.conn.execute("SELECT canonical_id FROM listings WHERE id = 'repost'").fetchone()
        self.assertIsNotNone(row)
        self.assertIsNone(row["canonical_id"])


if __name__ == "__main__":
    unittest.main()
