@echo off
echo Initializing Git repo...
git init

echo Configuring local Git author...
git config user.name "swathitalakk-hub"
git config user.email "swathitalakk-hub@users.noreply.github.com"

echo Setting remote origin...
git remote remove origin 2>nul
git remote add origin https://github.com/swathitalakk-hub/CodeAlpha_-music-player-interface.git

echo Adding files...
git add .

echo Committing changes...
git commit -m "Initial commit: Update UI and add new songs"

echo Pushing to main branch...
git branch -M main
git push -u origin main

echo.
echo Done! Your project has been pushed to GitHub.
pause
