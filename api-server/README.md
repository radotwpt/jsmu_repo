# JSMU API Server (Node.js & Express)

This directory contains the backend API server for the JSMU Web and Mobile applications. It is built with Node.js, Express.js, and connects to a MySQL database.

## Prerequisites

- Node.js (v18.x or later recommended)
- A running MySQL server
- An imported `db_jsmu.sql` schema into your MySQL database.

## Setup Instructions

1.  **Clone the repository (if you haven't already).**

2.  **Navigate to the API server directory:**
    ```sh
    cd api-server
    ```

3.  **Install dependencies:**
    The required packages should already be installed. If you need to reinstall them, run:
    ```sh
    npm install
    ```
    *If you encounter PowerShell execution policy errors on Windows, try running the command via `cmd.exe`:*
    ```sh
    cmd /c "npm install"
    ```

4.  **Configure Environment Variables:**
    - A `.env` file has been created for you.
    - Open the `.env` file and **update the following values** to match your local MySQL database configuration:
        - `DB_HOST` (e.g., `127.0.0.1`)
        - `DB_USER` (e.g., `root`)
        - `DB_PASSWORD` (your database password)
        - `DB_DATABASE` (should be `db_jsmu`)
    - **IMPORTANT:** Change the `JWT_SECRET` to a new, long, and random string for security.

5.  **Run the Server:**
    ```sh
    node server.js
    ```

6.  **Verify:**
    If successful, you will see a message like:
    `Server running on port 3001`
    `Successfully connected to the database.`

    The API will be available at `http://localhost:3001`.
