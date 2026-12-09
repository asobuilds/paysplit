# PaySplit Manual QA Checklist

## 1. Authentication & Security
- [ ] **Signup:** Go to /signup, create a new user. Verify it logs you in and redirects to /dashboard.
- [ ] **Login:** Log out, go to /login, and log back in. Verify the session persists.
- [ ] **Password Toggle:** Type a password. Click the Eye icon. Verify it toggles between hidden and visible text.
- [ ] **Forgot Password:** Go to /login, click Forgot Password?. Enter an email and submit. Verify the success message appears.
- [ ] **Route Protection:** Log out. Manually type /dashboard in the URL. Verify you are instantly redirected to /login.
- [ ] **API Protection:** Log out. Open a new tab and visit your-vercel-url.vercel.app/api/rules. Verify it returns a 401 Unauthorized JSON response.

## 2. Rules Engine (/rules)
- [ ] **Create Percentage Rule:** Create a rule (e.g., Savings, 20%). Verify it appears on the dashboard immediately.
- [ ] **Create Fixed Rule:** Create a rule (e.g., Rent, 50000 NGN). Verify it appears.
- [ ] **Validation:** Try to create a rule with a 5-digit account number. Verify the form blocks submission.
- [ ] **Toggle Active/Inactive:** Click the 3-dots on a rule. Toggle it to Inactive. Verify the UI visually changes (e.g., grays out).
- [ ] **Delete Rule:** Click the 3-dots and delete a rule. Verify it disappears from the list.

## 3. Pay Cycle Simulation (/dashboard)
- [ ] **Real-Time Preview:** In the Simulate Pay Cycle input, type 100000. 
  - [ ] Verify the preview instantly shows: Savings (20,000), Rent (50,000).
  - [ ] Verify the text is clearly visible (white/green text on dark background).
- [ ] **Execute Cycle:** Click Execute Pay Cycle. Verify a success toast appears.
- [ ] **History Table:** Scroll down to Pay Cycle History. 
  - [ ] Verify a new row exists.
  - [ ] Verify the Gross Amount matches 100,000.
  - [ ] Verify the Status is SUCCESS.
  - [ ] Verify the Splits count matches your active rules.
- [ ] **CSV Export:** Click the Export CSV button. Verify a .csv file downloads and opens correctly in Excel/Sheets.

## 4. Savings Goals (/savings)
- [ ] **Create Goal:** Create a goal (e.g., New Laptop, 500000 NGN).
- [ ] **Contribute:** Enter 10000 in the contribution field and click Contribute.
- [ ] **Progress Bar:** Verify the progress bar updates to 2%.
- [ ] **Over-contribution:** Try to contribute more than the remaining target. Verify it either caps at 100% or throws a clean error.

## 5. Mobile Responsiveness (Use Chrome DevTools -> Toggle Device Toolbar)
- [ ] **Navbar:** Verify the sticky navbar remains at the top and the background blurs when scrolling.
- [ ] **Hero Images:** Verify the Lagos market and Naira note images scale properly without horizontal scrolling.
- [ ] **Cards:** Verify all stat cards, rule cards, and savings cards stack vertically into a single column.
- [ ] **Spacing:** Verify the Execute Pay Cycle and Contribute buttons are not cut off or hidden behind the keyboard.

## 6. Error Handling & Edge Cases
- [ ] **Empty State:** Create a brand new user. Verify the dashboard shows 0 stats and the Rules page shows a clean empty state (no errors).
