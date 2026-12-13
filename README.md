# Cinderbox Legal

Privacy policies and terms for Cinderbox apps, published with GitHub Pages:

https://cinderbox-apps.github.io/cinderbox-legal/

This repository holds legal texts and the Pexo account deletion page. No app code, secret keys or build files.

## Layout

```
index.html              List of all apps and their documents
style.css               Shared style
<app-id>/privacy.html   Privacy policy of one app (English and Turkish)
pexo/delete-account.*   Pexo account and data deletion page (Play "delete account" URL)
```

| App | Folder | Privacy policy URL |
|-----|--------|--------------------|
| 12V Solar Planner | `solar12v/` | https://cinderbox-apps.github.io/cinderbox-legal/solar12v/privacy.html |
| Candle Pour Planner | `candle/` | https://cinderbox-apps.github.io/cinderbox-legal/candle/privacy.html |
| Pexo | `pexo/` | https://cinderbox-apps.github.io/cinderbox-legal/pexo/privacy.html |
| Pexo account deletion | `pexo/` | https://cinderbox-apps.github.io/cinderbox-legal/pexo/delete-account.html |

## Adding an App

1. Create `<app-id>/privacy.html` from an existing policy and change the app name, package name, data handling and date.
2. Add the app to `index.html` and to the table above.
3. Push to `main`. The page is live within a few minutes.
4. Paste the URL into Play Console (App content > Privacy policy) and into the app's store docs.

URLs are permanent: Play Console and the apps link to them. Never rename or move a published file.
