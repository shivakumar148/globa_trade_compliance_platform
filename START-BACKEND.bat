@echo off
title GlobalTrade Resolve - Backend Server
color 0A
cls

echo =====================================================
echo   GlobalTrade Resolve - Backend Startup
echo =====================================================
echo.

REM Check Java
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Java is NOT installed!
    echo.
    echo Please install Java 17 from:
    echo https://adoptium.net/temurin/releases/
    echo.
    echo Select: Version 17, Windows, x64, .msi
    echo.
    pause
    start https://adoptium.net/temurin/releases/
    exit
)

echo [OK] Java found!
echo.

REM Check MySQL
echo Checking MySQL...
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] MySQL command not in PATH - make sure MySQL service is running
    echo.
)

echo [INFO] Starting Spring Boot backend on port 8080...
echo [INFO] First run may take 2-3 minutes to download dependencies
echo [INFO] Wait for: "Started GlobalTradeResolveApplication"
echo.
echo =====================================================

cd /D "%~dp0"

REM Try mvn first, then mvnw
mvn -version >nul 2>&1
if %errorlevel% equ 0 (
    echo Using system Maven...
    mvn spring-boot:run
) else (
    echo Maven not in PATH. Using Maven Wrapper...
    if exist mvnw.cmd (
        mvnw.cmd spring-boot:run
    ) else (
        echo [ERROR] Neither mvn nor mvnw.cmd found!
        echo Please install Maven from https://maven.apache.org/download.cgi
        pause
        exit
    )
)

echo.
echo Backend stopped.
pause
