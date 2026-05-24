# Login Page Test Plan — Swag Labs (saucedemo.com)

## Application Overview

The login page at https://www.saucedemo.com/ is a single-screen form with a Username text input, a Password text input, and a Login button. Successful authentication redirects the user to /inventory.html. Failed attempts surface an inline error banner (data-test="error") with a dismiss button. The page openly lists six accepted usernames (standard_user, locked_out_user, problem_user, performance_glitch_user, error_user, visual_user) and a single shared password (secret_sauce). Both fields are required; submitting with an empty username shows "Epic sadface: Username is required" and with an empty password shows "Epic sadface: Password is required". Wrong credentials show "Epic sadface: Username and password do not match any user in this service". Locked users see "Epic sadface: Sorry, this user has been locked out."

## Test Scenarios

### 1. Login — happy path

**Seed:** ``

#### 1.1. Sign in with standard_user credentials

**File:** `tests/e2e/login-page/sign-in-standard-user.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed with Username input, Password input, and Login button visible
  2. Enter "standard_user" in the Username field
    - expect: The Username field contains the text "standard_user"
  3. Enter "secret_sauce" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button
    - expect: The browser navigates to https://www.saucedemo.com/inventory.html and the Products page is displayed

#### 1.2. Sign in with performance_glitch_user and land on inventory

**File:** `tests/e2e/login-page/sign-in-performance-glitch-user.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed
  2. Enter "performance_glitch_user" in the Username field
    - expect: The Username field contains the text "performance_glitch_user"
  3. Enter "secret_sauce" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button and wait up to 10 seconds for navigation
    - expect: The browser eventually navigates to https://www.saucedemo.com/inventory.html and the Products page is displayed (response may be slow)

#### 1.3. Sign in with problem_user credentials

**File:** `tests/e2e/login-page/sign-in-problem-user.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed
  2. Enter "problem_user" in the Username field
    - expect: The Username field contains the text "problem_user"
  3. Enter "secret_sauce" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button
    - expect: The browser navigates to https://www.saucedemo.com/inventory.html and the Products page is displayed

#### 1.4. Sign in with error_user credentials

**File:** `tests/e2e/login-page/sign-in-error-user.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed
  2. Enter "error_user" in the Username field
    - expect: The Username field contains the text "error_user"
  3. Enter "secret_sauce" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button
    - expect: The browser navigates to https://www.saucedemo.com/inventory.html and the Products page is displayed

#### 1.5. Sign in with visual_user credentials

**File:** `tests/e2e/login-page/sign-in-visual-user.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed
  2. Enter "visual_user" in the Username field
    - expect: The Username field contains the text "visual_user"
  3. Enter "secret_sauce" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button
    - expect: The browser navigates to https://www.saucedemo.com/inventory.html and the Products page is displayed

### 2. Login — negative scenarios

**Seed:** ``

#### 2.1. Show error when both username and password are empty

**File:** `tests/e2e/login-page/empty-credentials-error.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed with no error banner visible
  2. Leave the Username field empty
    - expect: The Username field remains empty
  3. Leave the Password field empty
    - expect: The Password field remains empty
  4. Click the "Login" button
    - expect: An error banner appears with the text "Epic sadface: Username is required" and the page URL remains https://www.saucedemo.com/

#### 2.2. Show error when username is provided but password is empty

**File:** `tests/e2e/login-page/empty-password-error.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed with no error banner visible
  2. Enter "standard_user" in the Username field
    - expect: The Username field contains the text "standard_user"
  3. Leave the Password field empty
    - expect: The Password field remains empty
  4. Click the "Login" button
    - expect: An error banner appears with the text "Epic sadface: Password is required" and the page URL remains https://www.saucedemo.com/

#### 2.3. Show error for unrecognised username and password combination

**File:** `tests/e2e/login-page/invalid-credentials-error.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed with no error banner visible
  2. Enter "not_a_real_user" in the Username field
    - expect: The Username field contains the text "not_a_real_user"
  3. Enter "wrong_password" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button
    - expect: An error banner appears with the text "Epic sadface: Username and password do not match any user in this service" and the page URL remains https://www.saucedemo.com/

#### 2.4. Show error when correct username is used with a wrong password

**File:** `tests/e2e/login-page/wrong-password-error.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed with no error banner visible
  2. Enter "standard_user" in the Username field
    - expect: The Username field contains the text "standard_user"
  3. Enter "wrong_password" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button
    - expect: An error banner appears with the text "Epic sadface: Username and password do not match any user in this service" and the page URL remains https://www.saucedemo.com/

#### 2.5. Show locked-out error for locked_out_user with correct password

**File:** `tests/e2e/login-page/locked-out-user-error.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed with no error banner visible
  2. Enter "locked_out_user" in the Username field
    - expect: The Username field contains the text "locked_out_user"
  3. Enter "secret_sauce" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button
    - expect: An error banner appears with the text "Epic sadface: Sorry, this user has been locked out." and the page URL remains https://www.saucedemo.com/

### 3. Login — error dismissal

**Seed:** ``

#### 3.1. Dismiss error banner using the close button

**File:** `tests/e2e/login-page/dismiss-error-banner.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed with no error banner visible
  2. Enter "invalid_user" in the Username field
    - expect: The Username field contains the text "invalid_user"
  3. Enter "wrong_password" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button
    - expect: An error banner appears with text "Epic sadface: Username and password do not match any user in this service"
  5. Click the close (X) button inside the error banner
    - expect: The error banner disappears and the login form is displayed without any error message

### 4. Login — edge cases

**Seed:** ``

#### 4.1. Username field accepts and trims leading/trailing whitespace but still fails auth

**File:** `tests/e2e/login-page/username-with-whitespace.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed
  2. Enter "  standard_user  " (with surrounding spaces) in the Username field
    - expect: The Username field contains the padded text
  3. Enter "secret_sauce" in the Password field
    - expect: The Password field contains the entered text (masked)
  4. Click the "Login" button
    - expect: An error banner appears because the username with surrounding spaces does not match any stored user, and the page URL remains https://www.saucedemo.com/

#### 4.2. Password field masks input characters

**File:** `tests/e2e/login-page/password-field-masked.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed
  2. Click the Password field and enter "secret_sauce"
    - expect: The typed characters are not visible as plain text — the field renders them as dots or asterisks (type="password" attribute is set)

#### 4.3. Login page is accessible directly without prior authentication

**File:** `tests/e2e/login-page/login-page-accessible-unauthenticated.spec.js`

**Steps:**
  1. Open a new browser context (no cookies or session storage) and navigate to https://www.saucedemo.com/
    - expect: The login page is displayed with Username input, Password input, and Login button — no redirect occurs

#### 4.4. Authenticated session is blocked from re-entering login page

**File:** `tests/e2e/login-page/authenticated-redirect-from-login.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed
  2. Enter "standard_user" in the Username field
    - expect: Username field contains "standard_user"
  3. Enter "secret_sauce" in the Password field
    - expect: Password field is filled
  4. Click the "Login" button
    - expect: The browser navigates to https://www.saucedemo.com/inventory.html
  5. Navigate the browser back to https://www.saucedemo.com/
    - expect: The application keeps the user on the inventory page or redirects back to /inventory.html rather than showing the login form again (session is preserved)

#### 4.5. Error input fields show visual error state (red border) on failed login

**File:** `tests/e2e/login-page/error-input-visual-state.spec.js`

**Steps:**
  1. Navigate to https://www.saucedemo.com/
    - expect: The login page is displayed with no error styling on input fields
  2. Enter "bad_user" in the Username field
    - expect: The Username field contains the text "bad_user"
  3. Enter "bad_pass" in the Password field
    - expect: The Password field contains the entered text
  4. Click the "Login" button
    - expect: Both the Username and Password inputs have the CSS class "error" applied, indicating a visual error state (red border)
