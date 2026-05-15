# Login Page

**URL:** https://qa.taltektc.com/  
**Explored:** 2026-05-14  
**API endpoint:** https://qa.taltektc.com/api/login_user.php  

The login form accepts either an **email address** or a **Student ID** in the same field (field placeholder: "Email address or Student ID"). The JavaScript routes the payload as `{ email }` when the value matches `\S+@\S+\.\S+`, otherwise as `{ id }`. The password field has a show/hide toggle. On success the user is redirected to `home.html`; on failure, an inline `<p id="error-msg">` displays the API's `message` value.

---

### Login — Happy Path

#### Sign in with valid email address and correct password
**Type:** positive  
**Priority:** P0  
**Preconditions:** Valid account exists with credentials available via `QA_USER` / `QA_PASS` environment variables  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Enter a valid email address in the "Email address or Student ID" field
4. Enter the correct password in the "Password" field
5. Click the "Log In" button
**Expected:** User is redirected to `home.html`; the login form is no longer visible; localStorage contains `accessToken`, `userId`, and `studentId`

#### Sign in with valid Student ID and correct password
**Type:** positive  
**Priority:** P0  
**Preconditions:** Valid student account with a known Student ID and password  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Enter a valid Student ID (non-email format) in the "Email address or Student ID" field
4. Enter the correct password in the "Password" field
5. Click the "Log In" button
**Expected:** User is redirected to `home.html`; localStorage contains `accessToken`

---

### Login — Negative Cases

#### Sign in with an unregistered email address
**Type:** negative  
**Priority:** P0  
**Preconditions:** None — no account exists for the supplied email  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Enter an unregistered but valid-format email address (e.g. `notauser@example.com`) in the "Email address or Student ID" field
4. Enter any non-empty string in the "Password" field
5. Click the "Log In" button
**Expected:** The inline error paragraph (`#error-msg`) displays "Invalid email address"; the user remains on the login page; no redirect occurs

#### Sign in with a valid email but wrong password
**Type:** negative  
**Priority:** P0  
**Preconditions:** A valid registered email address is known  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Enter a registered email address in the "Email address or Student ID" field
4. Enter an incorrect password in the "Password" field
5. Click the "Log In" button
**Expected:** The inline error paragraph (`#error-msg`) displays an authentication failure message; the user remains on the login page

#### Sign in with an invalid Student ID
**Type:** negative  
**Priority:** P1  
**Preconditions:** None — the Student ID does not exist in the system  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Enter a non-existent Student ID (e.g. `INVALID999`) in the "Email address or Student ID" field
4. Enter any non-empty string in the "Password" field
5. Click the "Log In" button
**Expected:** The inline error paragraph (`#error-msg`) displays "Invalid student ID"; the user remains on the login page

#### Submit the login form with both fields empty
**Type:** negative  
**Priority:** P0  
**Preconditions:** None  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Leave both the "Email address or Student ID" field and "Password" field empty
4. Click the "Log In" button
**Expected:** Browser-native required-field validation fires; neither field accepts empty submission; the form is not submitted and the user remains on the login page

#### Submit with only the email/ID field filled
**Type:** negative  
**Priority:** P1  
**Preconditions:** None  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Enter any text in the "Email address or Student ID" field
4. Leave the "Password" field empty
5. Click the "Log In" button
**Expected:** Browser-native required-field validation fires on the Password field; the form is not submitted

#### Submit with only the password field filled
**Type:** negative  
**Priority:** P1  
**Preconditions:** None  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Leave the "Email address or Student ID" field empty
4. Enter any text in the "Password" field
5. Click the "Log In" button
**Expected:** Browser-native required-field validation fires on the Email/ID field; the form is not submitted

---

### Login — Edge & Boundary Cases

#### Password field toggle — show and hide password
**Type:** edge  
**Priority:** P2  
**Preconditions:** None  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Enter any text in the "Password" field
4. Click the eye icon (`.toggle-password`) to reveal the password
5. Verify the password is now shown as plain text
6. Click the eye icon again to hide the password
**Expected:** Clicking the eye icon once changes the password field `type` attribute from `password` to `text` (password is visible); clicking again restores `type` to `password` (password is hidden); the icon class switches between `fa-eye` and `fa-eye-slash` accordingly

#### Navigate to "Forgot password?" link
**Type:** edge  
**Priority:** P1  
**Preconditions:** None  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Click the "Forgot password?" link
**Expected:** Browser navigates to `forget_password.html`; the "Find account" form is displayed with an email input field and a "Send Password Reset Link" button

#### Navigate to "Create new account" link
**Type:** edge  
**Priority:** P1  
**Preconditions:** None  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Click the "Create new account" link
**Expected:** Browser navigates to `signup.html`; the sign-up form is displayed

#### Login form not visible until visibility-change fires
**Type:** edge  
**Priority:** P2  
**Preconditions:** No `accessToken` present in localStorage  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Observe initial DOM state immediately after DOMContentLoaded
3. Ensure the `DOMContentLoaded` event triggers the `handleVisibilityChange` function
4. Verify the `.container` element has the `d-none` class removed
**Expected:** The login form container (`.container`) transitions from hidden (`d-none`) to visible once `handleVisibilityChange` runs and confirms no `accessToken` in localStorage

#### Already-authenticated user is auto-redirected
**Type:** edge  
**Priority:** P1  
**Preconditions:** A valid `accessToken` value exists in `localStorage`  
**Steps:**
1. Inject a mock `accessToken` value into `localStorage` before navigating
2. Navigate to `https://qa.taltektc.com/`
**Expected:** The page immediately redirects to `home.html` without displaying the login form

#### SQL-injection-like input in email field
**Type:** edge  
**Priority:** P2  
**Preconditions:** None  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Enter `' OR '1'='1` in the "Email address or Student ID" field
4. Enter any text in the "Password" field
5. Click the "Log In" button
**Expected:** The inline error paragraph (`#error-msg`) displays an error message (e.g. "Invalid email address" or "Invalid student ID"); no authentication bypass occurs and the user remains on the login page

#### XSS payload in email field
**Type:** edge  
**Priority:** P2  
**Preconditions:** None  
**Steps:**
1. Navigate to `https://qa.taltektc.com/`
2. Wait for the login form to become visible
3. Enter `<script>alert('xss')</script>` in the "Email address or Student ID" field
4. Enter any text in the "Password" field
5. Click the "Log In" button
**Expected:** No alert dialog appears; the `#error-msg` element displays a plain error string; the script payload is not executed
