# AquaAlert
 
AquaAlert is a web app where residents of Sarajevo report water and infrastructure problems in their neighborhood, confirm each other's reports, and follow what is being done about them. Administrators publish official information, mark affected areas on a map, and update the status of every problem.
 
Built for the CS412 Web Application Development project (social responsibility topic).
 
## The problem
 
Water is something people plan their whole day around. When there is no water, low pressure, or discolored water in a neighborhood, residents often find out the hard way, and they rarely know:
 
- whether the problem is only in their building or in the whole area,
- whether anyone has reported it,
- how long it will last and when it is solved.
 
Information is scattered between neighbors, phone calls and social media, and the people who are most affected (elderly people, families with small children, people who depend on water for medical reasons) are often the last to hear.
 
## Our solution
 
AquaAlert gives a neighborhood one shared, up-to-date place for these problems:
 
- Residents report a problem in a few clicks, with a description and an optional photo or PDF.
- Neighbors press "I have this problem too". After three confirmations an open report becomes **confirmed**, so the community, not just one person, vouches for it.
- Every report moves through a clear status: **open, confirmed, in progress, resolved**, and each change is saved with its time.
- Administrators mark neighborhoods as "No water" or "Reduced water" on a map, including planned works with start and end times, and post announcements.
- Residents follow neighborhoods and get notifications when something is reported, confirmed or changes status.
 
## Who it helps
 
- **Residents** know what is happening in their area and when to expect water again.
- **Vulnerable people** (elderly, families with children) can plan ahead, for example store water before a planned outage.
- **Utility staff and local administrators** get a clear, community-confirmed picture of where the problems are, instead of scattered calls.
- **The community as a whole** gets transparency and a record of how fast problems are solved.
 
## Features
 
**For residents**
- Register and log in
- Report a problem: type (water outage, water quality, low water pressure, infrastructure, other), neighborhood, description, optional attachment (JPG, PNG or PDF, up to 2 MB)
- Confirm other people's reports (you cannot confirm your own); three confirmations make a report "confirmed"
- Vote reports up or down
- Edit or delete your own reports
- Filter reports by problem type and neighborhood (type in the field to search)
- Reports of the same type in the same neighborhood are grouped as "similar reports"
- Map of affected areas with the current problems and planned works
- Follow neighborhoods and read notifications (unread count, mark all as read)
- Optional location: the app tells you if you are in an affected area (with a privacy notice; nothing is stored)
- See the time each report was posted
 
**For administrators**
- Admin dashboard with three tabs: Reports, Water areas, Announcements
- Change the status of any report, edit or delete reports
- Mark a neighborhood as "No water" or "Reduced water", with optional start and end time and a note
- Publish, edit and delete announcements
- Switch to the normal user view to see what residents see
 
## Technologies
 
- **Front end:** React, Vite, Tailwind CSS (JavaScript)
- **Back end:** Node.js with Express
- **Database:** MySQL / MariaDB
- **Security:** passwords are hashed (scrypt), logged-in users get a random session token, permissions are checked on the server (admin-only actions, users can only change their own reports), attachment type is checked from the file contents
 
## How to run it
 
You need **Node.js**, **Git** and **MySQL or MariaDB**. On Windows the easiest option is XAMPP (install only the MySQL component).
 
**1. Get the code**
 
```bash
git clone GitHub - ImaadoX/little-yellow: Aqua Alert
cd little-yellow
npm install
```
 
**2. Start the database**
 
Start MySQL (in XAMPP: open the Control Panel and press Start next to MySQL).
 
**3. Create the database (once)**
 
Run these three files in this order, from the project folder. With XAMPP on Windows, use Git Bash and call `/c/xampp/mysql/bin/mysql` instead of `mysql`.
 
```bash
mysql -u root < server/schema.sql
mysql -u root aquaalert < server/update.sql
mysql -u root aquaalert < server/update2.sql
```
 
`schema.sql` creates the `aquaalert` database, its tables and a local database user for the server.
 
**4. Create an administrator account (once)**
 
```bash
node server/server.js create-admin admin@test.com admin12345 "Admin"
```
 
The password needs at least 8 characters. Normal residents register in the app.
 
**5. Start the server and the app (two terminals)**
 
Terminal 1, the API:
 
```bash
node server/server.js
```
 
Terminal 2, the web app:
 
```bash
npm run dev
```
 
## Limitations and next steps
 
- Sessions are kept in the server's memory, so everyone has to log in again after the server restarts.
- The database user and password are for local development only. A real deployment would use environment variables and HTTPS.
- Notifications appear inside the app; there is no email or push notification yet.
- Reports are not checked for duplicates automatically, only grouped when they have the same type and neighborhood.
- Next steps: email/SMS alerts for followed neighborhoods, more neighborhoods and municipalities, a dashboard with statistics for the utility company, and a hosted version so residents do not need to run it locally.
 
## Team
 
- Imaad Omerović
- Aldin Sokol
- Rijad Aljović