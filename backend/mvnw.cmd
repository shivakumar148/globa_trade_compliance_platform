@REM ----------------------------------------------------------------------------
@REM Maven Wrapper startup batch script, version 3.2.0
@REM ----------------------------------------------------------------------------
@echo off
@setlocal

set ERROR_CODE=0

@REM set local scope for the variables
set MAVEN_PROJECTBASEDIR=%~dp0

set MAVEN_OPTS=-Xms256m -Xmx512m

@REM Find the project base directory by looking for .mvn directory
:findBaseDir
set FIND_MAVEN_PROJECTBASEDIR=%MAVEN_PROJECTBASEDIR%
if not exist "%FIND_MAVEN_PROJECTBASEDIR%\.mvn" goto baseDirLoop
goto endBaseDirSearch
:baseDirLoop
cd /D %FIND_MAVEN_PROJECTBASEDIR%
:endBaseDirSearch
set MAVEN_PROJECTBASEDIR=%FIND_MAVEN_PROJECTBASEDIR%
cd /D "%MAVEN_PROJECTBASEDIR%"

@REM Setup M2_HOME
set M2_HOME=%USERPROFILE%\.mvn\wrapper\dists\apache-maven-3.9.6

@REM Detect Java
if defined JAVA_HOME goto init
echo.
echo Error: JAVA_HOME is not set.
echo Please install Java 17 and set JAVA_HOME.
echo Download from: https://adoptium.net/
echo.
set ERROR_CODE=1
goto error

:init
set JAVACMD=%JAVA_HOME%\bin\java.exe
if exist "%JAVACMD%" goto mvnSetup
echo.
echo Error: JAVA_HOME is set to an invalid directory.
echo JAVA_HOME = "%JAVA_HOME%"
echo.
set ERROR_CODE=1
goto error

:mvnSetup
set MAVEN_WRAPPER_JAR="%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar"
set MAVEN_WRAPPER_PROPERTIES="%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.properties"

@REM Try downloading maven wrapper jar if missing
if exist %MAVEN_WRAPPER_JAR% goto execute

echo Downloading Maven Wrapper...
"%JAVACMD%" -cp "" org.apache.maven.wrapper.MavenWrapperMain %MAVEN_WRAPPER_PROPERTIES% 2>nul
if not "%ERRORLEVEL%"=="0" (
    curl -L "https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar" -o %MAVEN_WRAPPER_JAR% 2>nul
    if not "%ERRORLEVEL%"=="0" (
        powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; (New-Object System.Net.WebClient).DownloadFile('https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar', '%MAVEN_WRAPPER_JAR%')"
    )
)

:execute
set DOWNLOAD_URL="https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.6/apache-maven-3.9.6-bin.zip"
set MAVEN_HOME=%USERPROFILE%\.mvn\wrapper\dists\apache-maven-3.9.6

if exist "%MAVEN_HOME%\bin\mvn.cmd" (
    set MVN_CMD=%MAVEN_HOME%\bin\mvn.cmd
    goto runMaven
)

echo Maven not found locally. Downloading Maven 3.9.6...
mkdir "%USERPROFILE%\.mvn\wrapper\dists" 2>nul
powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $client = New-Object System.Net.WebClient; $client.DownloadFile(%DOWNLOAD_URL%, '%TEMP%\maven.zip'); Expand-Archive -Path '%TEMP%\maven.zip' -DestinationPath '%USERPROFILE%\.mvn\wrapper\dists' -Force; Move-Item '%USERPROFILE%\.mvn\wrapper\dists\apache-maven-3.9.6' '%USERPROFILE%\.mvn\wrapper\dists\apache-maven-3.9.6' -Force"
echo Maven downloaded!
set MVN_CMD=%MAVEN_HOME%\bin\mvn.cmd

:runMaven
"%MVN_CMD%" %*
if ERRORLEVEL 1 goto error
goto end

:error
set ERROR_CODE=1

:end
@endlocal & set ERROR_CODE=%ERROR_CODE%

exit /B %ERROR_CODE%
