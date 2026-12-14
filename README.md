# Roll Call – Student Attendance Management System

A clean, responsive attendance dashboard built with plain **HTML, CSS, and JavaScript**. No frameworks, no build step, no backend. Everything is saved in your browser with `localStorage`.

## Features

- Add, edit, and delete students (name, roll number, class)
- Mark each student **Present** or **Absent** (click again to undo)
- Search students by name and filter by status
- Live totals: total, present, absent, and not marked
- Attendance rate with a visual breakdown bar
- Generate an attendance summary, then copy it or download it as `.txt`
- Bulk actions: **Mark all present** and **Clear marks**
- Data persists after refresh. Marks reset automatically each new day, while the student list is kept
- Responsive layout for desktop, tablet, and mobile

## Project structure

```
student-attendance-system/
├── index.html   # Page structure
├── style.css    # Dashboard styling
├── script.js    # App logic and localStorage
└── README.md
```

## Run it with VS Code and Live Server

1. Install [Visual Studio Code](https://code.visualstudio.com/).
2. Open VS Code and go to **Extensions** (`Ctrl+Shift+X`, or `Cmd+Shift+X` on Mac).
3. Search for **Live Server** (by Ritwick Dey) and click **Install**.
4. Choose **File → Open Folder…** and select the `student-attendance-system` folder.
5. Open `index.html` in the editor.
6. Right-click anywhere in the file and choose **Open with Live Server**. You can also click **Go Live** in the bottom-right status bar.
7. Your browser opens at `http://127.0.0.1:5500`. Edits you save in VS Code reload the page automatically.

To stop the server, click **Port: 5500** in the status bar.

You can also open `index.html` directly in a browser. Live Server is just more convenient while editing.

## Upload to GitHub

```bash
cd student-attendance-system
git init
git add .
git commit -m "Initial commit: student attendance system"
git branch -M main
git remote add origin https://github.com/<your-username>/student-attendance-system.git
git push -u origin main
```

Create the empty repository on GitHub first (without a README, since this project has one).

### Optional: host it free with GitHub Pages

1. In your repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*.
3. Choose branch `main` and folder `/ (root)`, then save.
4. After a minute, your app is live at `https://<your-username>.github.io/student-attendance-system/`.

## Notes on data

- Data is stored under the key `rollcall.attendance.v1` in your browser’s `localStorage`.
- Data stays on your device. It is not shared between browsers or computers.
- Clearing site data in your browser removes all students and attendance records.

## License

Free to use and modify. Add a `LICENSE` file (for example MIT) if you want to set formal terms.
