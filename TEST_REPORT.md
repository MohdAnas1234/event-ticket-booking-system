# Evently – Test Report

## 1. Backend Tests

**Testing tool:** Vitest

**Latest test results:**
- Test files passed: 4
- Test files failed: 2
- Total tests: 55
- Passed: 53
- Failed: 2

### Failed tests
1. `bookingRoutes.test.ts` – Authenticated user booking test timed out after 5 seconds.
2. `eventRoutes.test.ts` – Admin event creation test timed out after 5 seconds.

These two tests require further investigation.

## 2. Frontend Build

**Build tool:** Vite

Status: PASSED

- 2,288 modules transformed.
- Production build completed successfully.

## 3. Manual Testing

The following features were manually checked:

- User registration and login
- Event listing
- User ticket booking
- My Bookings page
- Booking cancellation
- Seat restoration after cancellation
- Admin event creation
- Admin event editing and deletion
- Adding event seats
- Navigation and logout

## 4. Conclusion

The main frontend features and user booking workflows were manually tested. The frontend production build succeeded. Two backend automated tests timed out and remain under investigation.
