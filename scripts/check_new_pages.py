"""比對 Hugo 官方 sitemap 與各語言的 api.md、cli.md，列出索引缺少的頁面。

放在專案內任何位置都能從任何目錄執行，有缺少的頁面時 exit code 為 1。
可帶一個參數覆蓋 sitemap 網址（測試用）。
"""
import re
import sys
import urllib.request
from pathlib import Path

SITEMAP = "https://gohugo.io/sitemap.xml"
# 用網址前綴決定頁面屬於哪個索引，不管它在文檔的哪一層
INDEXES = {
    "api.md": ("/functions/", "/methods/", "/hugo-pipes/"),
    "cli.md": ("/commands/",),
}
# 根指令頁，索引只收錄子指令
IGNORE = {"/commands/hugo/"}

try:
    url = sys.argv[1] if len(sys.argv) > 1 else SITEMAP
    sitemap = urllib.request.urlopen(url, timeout=10).read().decode()
except OSError as e:
    sys.exit(f"無法讀取 sitemap: {e}")
site_urls = sorted(re.findall(r"<loc>(.*?)</loc>", sitemap))

# 往上找 content 目錄，腳本不必跟索引檔放在一起（各語言各有一份索引）
root = next((p for p in Path(__file__).resolve().parents if (p / "content").is_dir()), None)
if root is None:
    sys.exit("往上找不到 content 目錄")
files = sorted((f, prefixes) for name, prefixes in INDEXES.items()
               for f in root.glob(f"content/*/reference/{name}"))
if not files:
    sys.exit("找不到 content/*/reference/ 下的 api.md、cli.md")

found = False
for file, prefixes in files:
    # sitemap 的網址全是小寫，索引裡卻有 toJSON 這類大小寫，所以忽略大小寫比對
    text = file.read_text(encoding="utf-8")
    indexed = {u.lower() for u in re.findall(r"\]\((https://gohugo\.io/[^)]*)\)", text)}
    missing = []
    for url in site_urls:
        path = url.removeprefix("https://gohugo.io")
        # 區段首頁（如 /functions/）本身不收錄在索引裡
        if path.startswith(prefixes) and path not in prefixes and path not in IGNORE \
                and url.lower() not in indexed:
            missing.append(url)
    if missing:
        found = True
        print(f"{file.relative_to(root)} 缺少 {len(missing)} 頁:")
        for url in missing:
            print(f"  {url}")

if not found:
    print("沒有新頁面")
sys.exit(found)
