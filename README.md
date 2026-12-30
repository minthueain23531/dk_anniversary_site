# dk_anniversary_site
Show Our Love

## Album maintenance

Use the 2026 branch. Keep images in images/YYYY and preserve filename case.
After changing photos, double-click Update-Photos.cmd on Windows or run
`python3 album.py --update` on Ubuntu. Commit photos.js with the images.
Run `python3 album.py` to check the asset list and album index.

## Ubuntu static export

From the repository directory, use Python 3 with no external packages.

```sh
git pull --ff-only origin 2026
python3 album.py
python3 album.py --export "$HOME/anniversary-$(date +%Y%m%d-%H%M%S)"
```

Each export creates a new directory and regenerates photos.js from the year
folders. Publish only the contents of that export to your configured web root.
Replace the previous release instead of merging folders so removed photos
do not remain online. Keep the Git checkout outside the web root.
The export excludes Git history, editor files, README files and update tools.

The date and quiz gates run in the browser. Visitors who can fetch the site
files can read the answers configured in the code and download the photos.
Restrict access to the entire site, including static files, on the server.
