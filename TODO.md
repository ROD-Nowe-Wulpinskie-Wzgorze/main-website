# Open items

Ship with placeholders; fill these in after launch by editing `content/*.json`.

## Content
- [ ] Board roles and names, term of office (`board.json`, `site.json.termOfOffice`). The role structure is a guess: confirm it.
- [ ] Duty hours and place (`site.json.dutyHours`, `dutyPlace`)
- [ ] Postcode and directions (`site.json.address.postcode`, `directions`)
- [ ] Google Maps link to the garden: paste the place's "Udostępnij" link into `site.json.mapsUrl` (and optionally a route link into `mapsDirectionsUrl`)
- [ ] ISAD panel: what members can do, sign-in steps, a screenshot (`site.json.panel`)
- [ ] Drive links and "updated" dates for Regulamin and Statut (`documents.json`)
- [x] Garden photo for the home page (gate photo, 1600 px wide, `public/images/ogrod.jpg`)
- [ ] Confirm the bank account number stays public

## Decisions still open
- [ ] Facebook: which admin account owns the Meta app and token (ideally a board account, not a personal one)
- [ ] Post titles: first line of the post as the title (current default) or no titles
- [ ] Workspace policy: allow "anyone with the link" sharing for the public documents folder

## Setup (README › Manual steps)
- [ ] Domain verified for the GitHub organisation
- [ ] Blogger custom domain removed
- [ ] DNS records switched at Squarespace
- [ ] `FB_PAGE_TOKEN` secret and `FB_PAGE_ID` variable added
- [ ] "Enforce HTTPS" enabled after the certificate is issued
