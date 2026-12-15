"""Fetch only public publisher metadata. No dashboard records, keys or tracking."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit
from urllib.request import Request, urlopen, HTTPRedirectHandler, build_opener
from xml.etree import ElementTree as ET
import hashlib
import html
import json
import re
import sys

CHANNELS = {
    'Parallel Wealth': 'UCQPbiV4Poo3X7_POJ9GC6nA',
    'Ben Felix': 'UCDXTQ8nWmx_EhZ2v-kp7QxA',
    'The Plain Bagel': 'UCFCEuCsyWP0YkP3CZ3Mr01Q',
    'Beavis Wealth': 'UCoYDuEolAYsjQzzqe2dh1sg',
    'PWL Capital': 'UCatJrFITPUTdZmal_nqn8QA',
    'Rational Reminder': 'UCOErWFfNOQzXsgE7f5S_ULw',
    'Michael Kitces': 'UCXc_P8cKMbUvHFyDwAtz--Q',
    'Trans Canada Wealth': 'UCh2w7eUlFaSEMmYaLDguOxw',
    'Canada Retirement Plans': 'UC41YopEoe0LdYf_20LfXNiQ',
}
CRA = 'https://www.canada.ca/content/dam/cra-arc/migration/cra-arc/esrvc-srvce/rss/'
SOURCES = [(name,'video','https://www.youtube.com/feeds/videos.xml?channel_id='+cid) for name,cid in CHANNELS.items()] + [
    ('CRA tax tips','update', CRA+'mdrm-eng.xml'),
    ('CRA business','update', CRA+'bsnsss-eng.xml'),
    ('CRA individuals','update', CRA+'t1gtrdy-eng.xml'),
    ('Finance Canada','update','https://api.io.canada.ca/io-server/gc/news/en/v2?dept=departmentfinance&format=atom&orderBy=desc&pick=60&sort=publishedDate&type=newsreleases'),
    ('Bank of Canada','update','https://www.bankofcanada.ca/content_type/press-releases/feed/'),
    ('Retiring Canada','podcast','https://retiringcanada.ca/feed/podcast/retiring-canada/'),
    ('Rational Reminder Podcast','podcast','https://rationalreminder.libsyn.com/rss'),
    ('Canadian Retirement Roadmap','podcast','https://feed.podbean.com/patrickbriscoe/feed.xml'),
    ('The Money Scope','podcast','https://feeds.libsyn.com/491228/rss'),
    ('Portfolio Talks','podcast','https://api.riverside.fm/hosting/C9wGRya7.rss'),
    ('The Incorporated Canadian','podcast','https://media.rss.com/the-incorporated-canadian/feed.xml'),
]
MAX_BYTES = 12_000_000
ALLOWED = ('riverside.fm','rss.com','riverside.com','podcasts.apple.com','youtube.com','canada.ca','bankofcanada.ca','retiringcanada.ca','libsyn.com','rationalreminder.ca','podbean.com','moneyscope.ca','canadianretirementroadmap.com','patrickbriscoe.ca')
def permitted(host):
    return host and any(host==d or host.endswith('.'+d) for d in ALLOWED)

class Redirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        u=urlsplit(newurl)
        if u.scheme!='https' or u.username or not permitted(u.hostname):
            raise ValueError('unlisted feed redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def instant(raw):
    try:
        d=datetime.fromisoformat(raw.replace('Z','+00:00'))
    except ValueError:
        d=parsedate_to_datetime(raw)
    return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).astimezone(timezone.utc)

def field(item, *keys):
    for key in keys:
        value=item.findtext('{*}'+key)
        if value and value.strip():
            return value.strip()
    return ''

def parse(data,name,kind,now):
    if len(data)>MAX_BYTES or re.search(br'<!ENTITY|<!DOCTYPE',data,re.I):
        raise ValueError('unsafe or oversized feed')
    root=ET.fromstring(data)
    nodes=root.findall('{*}entry') or root.findall('.//{*}item')
    rows={}
    for item in nodes:
        title=' '.join(html.unescape(field(item,'title')).split())[:240]
        try:
            stamp=instant(field(item,'published','pubDate','date','updated'))
        except (ValueError,TypeError,OverflowError):
            continue
        if not title or stamp>now+timedelta(minutes=10):
            continue
        link=next((e.attrib.get('href') or e.text or '' for e in item.findall('{*}link') if e.attrib.get('rel','alternate')=='alternate'),'').strip()
        views=None
        if kind=='video':
            vid=field(item,'videoId')
            if not re.fullmatch(r'[\w-]{11}',vid,re.ASCII) or field(item,'channelId')!=CHANNELS[name]:
                continue
            short='/shorts/' in link
            link='https://www.youtube.com/watch?v='+vid
            stat=item.find('.//{*}statistics')
            n=stat.get('views','') if stat is not None else ''
            if n.isdigit() and len(n)<=15:
                views=int(n)
        else:
            u=urlsplit(link)
            if u.scheme not in ('https','http') or not permitted(u.hostname) or u.username or u.port:
                continue
            link=urlunsplit(('https',u.hostname,u.path,u.query,''))
        if len(link)>600: continue
        row=dict(id=hashlib.sha256(link.encode()).hexdigest()[:18],title=title,url=link,date=stamp.isoformat(timespec='seconds'),source=name,kind=kind)
        if kind=='video':
            row.update(views=views,short=short)
        rows[link]=row
    ordered=sorted(rows.values(),key=lambda x:x['date'],reverse=True)
    # Compare only with the 12 preceding posts from this channel and matching format.
    if kind=='video':
        for i,r in enumerate(ordered):
            prior=[a['views'] for a in ordered[i+1:] if a['short']==r['short'] and a['date']<r['date']][:12]
            if len(prior)==12 and None not in prior:
                r['history']=prior
    return ordered[:24]

def fetch(source,now):
    name,kind,url=source
    try:
        req=Request(url,headers={'User-Agent':'HeraldDiscovery/1.0 (public RSS reader)','Accept':'application/atom+xml, application/rss+xml, application/xml, text/xml, */*'})
        with build_opener(Redirects).open(req,timeout=16) as stream:
            data=stream.read(MAX_BYTES+1)
        rows=parse(data,name,kind,now)
        result='ok' if rows else 'no dated links'
    except Exception as exc:
        rows=[]
        result='HTTP '+str(exc.code) if hasattr(exc,'code') else type(exc).__name__
    print(name,result,len(rows),'items,',sum('history' in x for x in rows),'full comparisons',flush=True)
    return dict(name=name,kind=kind,count=len(rows),status=result),rows

def collect():
    now=datetime.now(timezone.utc).replace(microsecond=0)
    feeds,items=[],{}
    with ThreadPoolExecutor(max_workers=4) as pool:
        for status,rows in pool.map(lambda source:fetch(source,now),SOURCES):
            feeds.append(status)
            for item in rows: items.setdefault(item['id'],item)
    return dict(schema=1,checked=now.isoformat(),feeds=feeds,items=list(items.values()))

if __name__=='__main__':
    result=collect()
    Path('ideas.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
    if not result['items']: sys.exit('No dated links available. Existing snapshot stays in place.')

