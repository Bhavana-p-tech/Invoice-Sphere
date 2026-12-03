<h1 align="center">Invoice Sphere</h1>

<p align="center">
  A full-stack invoice generation and billing management portal for small businesses, with secure login, client management and payment tracking.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#screenshots">Screenshots</a> •
  <a href="#setup-and-run">Setup</a> •
  <a href="#how-it-works">How it works</a>
</p>

## Overview
Invoice Sphere helps small businesses create invoices, manage clients and track payments from one place. Each user registers, logs in securely and sees only their own data on a protected dashboard.

## Features
| Feature | Description |
|---|---|
| Multi-user accounts | Secure registration and login |
| Protected dashboard | Only logged-in users can access their data |
| Client management | Add, view, edit and delete clients |
| Invoice generation | Create and manage invoices for clients |
| Payment tracking | Record payments and see paid and pending invoices |
| Responsive UI | Works on desktop and mobile screens |

## Tech Stack
- **Frontend:** React.js, HTML, CSS, JavaScript
- **Backend:** Express.js (Node.js), PHP [say which parts use which, e.g. Express for auth and APIs, PHP for ...]
- **Database:** MySQL (relational schema with CRUD operations)

## Screenshots
| Login | Dashboard | Invoice |
|---|---|---|
| ![login](screenshots/login.png) | ![dashboard](screenshots/dashboard.png) | ![invoice](screenshots/invoice.png) |

## How it works
1. A user registers and logs in.
2. After login, the user reaches a protected dashboard.
3. The user adds clients and creates invoices for them.
4. Payments are recorded against invoices, and the dashboard shows the payment status.

## Database
MySQL relational database with tables for [users, clients, invoices, payments]. Import the schema from `[database/schema.sql]` to create them.

## Setup and Run
```bash
# 1. Clone the repository
git clone https://github.com/Bhavana-p-tech/[repo-name].git
cd [repo-name]

# 2. Database
# Create a MySQL database and import [database/schema.sql]

# 3. Backend
cd [backend-folder]
npm install
node [server-file].js

# 4. Frontend
cd [frontend-folder]
npm install
npm start
```
Then open `http://localhost:3000` in your browser.

## Environment Variables
Create a `.env` file in the backend folder (never commit it):
```
DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=[database-name]
JWT_SECRET=[only if you use JWT]
```

<details>
<summary>Project Structure</summary>

```
[repo-name]/
├── [frontend-folder]/   # React app
├── [backend-folder]/    # Express / PHP APIs
├── database/            # SQL schema
└── screenshots/
```
</details>

## Future Improvements
- [e.g. download invoices as PDF]
- [e.g. email invoices to clients]
- [e.g. deploy the app online]

## Author
**Bhavana P**
[LinkedIn](https://linkedin.com/in/bhavana-p-dev) | [GitHub](https://github.com/Bhavana-p-tech)
