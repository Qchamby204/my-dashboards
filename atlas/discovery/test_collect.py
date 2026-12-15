import unittest
from datetime import datetime, timezone
from collect import CHANNELS, parse

NOW=datetime(2026,12,15,tzinfo=timezone.utc)
def atom(i,short=False,views=7):
    path='shorts/' if short else 'watch?v='
    return f"""<entry><title>Test {i}</title><yt:videoId>{i:011d}</yt:videoId>
    <yt:channelId>{CHANNELS['Ben Felix']}</yt:channelId><link href="https://www.youtube.com/{path}{i:011d}"/>
    <published>2026-11-{i:02d}T12:00:00Z</published><media:group>
    <media:statistics views="{views}"/></media:group></entry>"""

def playlist(rows):
    return parse(('<feed xmlns="test" xmlns:yt="yt" xmlns:media="testmedia">'+''.join(rows)+'</feed>').encode(),'Ben Felix','video',NOW)

class TestFeed(unittest.TestCase):
    def test_compares_only_earlier_matching_uploads(self):
        items=playlist([atom(i,views=i) for i in range(1,13)]+[atom(13,True,200),atom(14,False,1000),atom(14,False,1000)])
        self.assertEqual(len(items),14)
        self.assertEqual(items[0]['history'],list(range(12,0,-1)))
        self.assertFalse(any('history' in a for a in items[1:]))
    def test_incomplete_data_is_not_a_signal(self):
        items=playlist([atom(i) for i in range(1,12)]+[atom(12,views=''),atom(13)])
        self.assertNotIn('history',items[0])
        self.assertIsNone(items[1]['views'])
    def test_rss_links_are_public_and_dated(self):
        def news(link,day=4):
            return f'<item><title>Test &amp; news</title><link>{link}</link><pubDate>{day} Dec 2026 12:00:00 GMT</pubDate></item>'
        url='https://www.canada.ca/en/example'
        raw='<rss><channel>'+news('javascript:alert(1)')+news(url)+news('https://canada.ca.example.com')+news(url+'2',25)+'</channel></rss>'
        items=parse(raw.encode(),'CRA','update',NOW)
        self.assertEqual([x['url'] for x in items],[url])
        self.assertEqual(items[0]['title'],'Test & news')
        with self.assertRaises(ValueError):parse(b'<!DOCTYPE unsafe>','CRA','update',NOW)

