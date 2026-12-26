# Data and privacy

My Weight Tracker stores your name, gender, age, height, and dated weight history in `localStorage` under the `my-weight-tracker:v1` key. Your records stay in the browser profile where you entered them. My Weight Tracker has no account, backup, or synchronization across devices or browsers. GitHub Pages serves the app files, and My Weight Tracker keeps your records out of requests to GitHub.

Any page on the same origin can read the same local storage. The protocol, domain, and port define the origin. For example, `https://moralesbang.github.io/my-weight-tracker/` and `https://moralesbang.github.io/other-project/` share storage access because their URLs differ only by path. The versioned key helps avoid naming collisions. A dedicated custom subdomain, such as `https://my-weight-tracker.example.com/`, isolates the app’s storage from other Pages sites.

Anyone with access to the same browser profile can view these records. You can lose them by clearing site data, closing a private browsing session, or letting the browser clear its storage. You can delete the profile and weight entries from this browser in My Weight Tracker. If the browser blocks a storage operation or the saved data is invalid, the app reports the error and preserves the stored value.

## Storage format

The value is one JSON object with a profile and an array of entries. Each entry has a random UUID, weight in kilograms and a timestamp in milliseconds since the Unix epoch. Dates and times render in English in the device’s current time zone. Changing time zones can change the displayed day. The age and height fields store whole numbers. The name and gender fields accept up to 60 characters each.

The app validates records before reading or writing. It updates other tabs through the browser’s storage event. Concurrent changes in two tabs can overwrite each other. Local storage is unencrypted. The app has no analytics, remote fonts or external health requests.

## Troubleshooting

- **Missing history** — Check the browser profile, site address and private browsing settings. Local development, the preview server and the live site have separate storage.
- **Can’t open your data** — Enable site storage and select **Try again**. If the stored value is damaged, copy it from browser developer tools before using **Reset local data**. Reset removes the stored value after confirmation.
- **Could not save changes** — Check available space and site storage permissions. The interface only reports a successful save after the browser accepts it.
