HR-Cabs-Web-Application
Web-based HR Cabs vehicle rental and booking management system. The system supports the main workflow from customer registration and vehicle browsing through booking, operations management, driver assignment and ride-status updates.

Core Workflow

Customer → Register/Login → Browse Vehicles → Select Vehicle → Check Availability → Create Booking → Operations Dashboard → Confirm/Reject → Assign Driver → Driver Dashboard → Update Ride Status

Technology Next.js TypeScript Prisma MySQL GitHub

Team Member Responsibility Sahla — Team Leader Authentication & Integration Rifdha — Member 2 Vehicle Management Afrath — Member 3 Booking & Rental Ilham — Member 4 Operations & Driver Dashboards Project Structure

The project will be organized into frontend, backend, database, and documentation sections as development progresses.

Project Goal

Build and demonstrate the core HR Cabs workflow from customer registration/login to vehicle browsing, booking, operations processing, driver assignment and ride-status updates.

Live GPS Tracking

Live ride tracking uses the driver's browser geolocation, Google Maps JavaScript API for the customer map, and Google Maps Routes API for traffic-aware ETA.

1. In Google Cloud, enable Maps JavaScript API and Routes API and configure billing.
2. Set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` for the browser map. Restrict this key to the Maps JavaScript API and your application's HTTP referrers.
3. Set `GOOGLE_MAPS_ROUTES_API_KEY` for server-side ETA requests. Keep this key private and restrict it to Routes API.
4. Restart/redeploy the app after setting the keys. Use HTTPS for deployed driver devices; browsers permit geolocation on localhost during development.
5. After a driver starts an assigned trip, they tap **Start sharing location** on the Driver Dashboard. The customer can then open `/customer/tracking`.

Location sharing is opt-in and limited to an assigned trip in progress. The customer's location view and Google Maps Routes API receive the driver's current coordinates; Google also receives the booking's drop-off address to calculate the route. Only the latest position is retained, and it is deleted when the ride is completed. Customers see the last update time; the ETA is a traffic-aware estimate and can change with road conditions. Drivers need to keep the dashboard open and allow location permission for updates to continue.

Password Recovery

Password reset is available from the Customer, Admin, Operations, Driver, and Customer Support login pages. Configure the following environment variables to send reset links:

- `APP_URL`: the app's public base URL (use HTTPS in production).
- `SMTP_HOST` and `SMTP_PORT`: your SMTP server and port.
- `SMTP_SECURE`: optional; set `true` for implicit TLS (typically port 465), or `false` for STARTTLS (typically port 587).
- `SMTP_FROM`: the verified sender address.
- `SMTP_USER` and `SMTP_PASSWORD`: optional SMTP credentials; configure both or neither.

Keep SMTP credentials in the deployment environment or an ignored `.env` file; never commit them. Apply the password recovery schema migration with `npx prisma migrate deploy` before using the feature. Reset links expire after 30 minutes and can only be used once.