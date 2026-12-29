MORROW — DAILY DATE NAVIGATION + BOTTOM NAV REDESIGN

This is an update to the existing Morrow web/PWA project.

WHAT CHANGED
- Added previous-day and next-day controls beside the date at the top of the app.
- Tap the date to choose any day from the calendar.
- Food entries are saved against the selected date and the calorie totals, meal breakdown and home dashboard update when the date changes.
- Movement entries are saved against the selected date and the movement list filters to that day.
- Existing food and movement records are migrated on first launch so they remain visible rather than disappearing.
- Enlarged the bottom navigation and updated it to a soft blush/mauve palette with a plum selected tab.
- Updated the service-worker cache version so deployed devices can receive the new files.

GITHUB / NETLIFY UPDATE
1. Download and unzip this project.
2. In your GitHub repository, replace the existing root files with these files. Keep them at the repository root, not inside an extra folder.
3. Commit the changes and wait for Netlify to finish deploying.
4. Reopen your app. If the old version is still showing, fully close the browser tab and reopen the site.

DATA NOTE
Food, movement, goals, measurements and weigh-ins continue to use this browser/device's local storage. This update does not add cloud sync between devices. Existing local data is not intentionally cleared.


APP ICON RESTORE
- Restored the Morrow heart artwork in the SVG icon.
- Added PNG icons for Android/PWA and the iPhone Home Screen (apple-touch-icon.png).
- Updated manifest icon declarations and the service-worker cache version.
- After redeploying, remove the old Morrow Home Screen shortcut and add it again from Safari if iOS continues showing the previous icon.
