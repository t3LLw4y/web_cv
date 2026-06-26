System Requirements (Minimum)
To run or further develop this project, your computer needs:
Java Development Kit (JDK): Version 21 or higher.
Database: PostgreSQL version 12 or higher.
Management Tool: Maven (Usually integrated within the IDE).
Recommended IDE: IntelliJ IDEA, Eclipse, or Visual Studio Code.

Project Creation and File Structure
If you want to recreate this project from scratch, go to Spring Initializr, select Maven, Java 21, Spring Boot 3.x/4.x and add 3 dependencies: Spring Web, Spring Data JPA, PostgreSQL Driver.
After extracting, place the files EXACTLY in the following structure:

Root Directory:
pom.xml: Maven dependency management file (keep in the root directory).
README.md: This instruction file.
.gitignore: File to prevent uploading junk to GitHub.

Backend Directory (Java Source Code):
src/main/java/com/example/demo/: Place all .java source files here.
DemoApplication.java (The main execution file of the system).
PublicApiController.java (Contains API and Token handling logic).
Entity and Repository files (Profile.java, Section.java...).

Configuration & Frontend Directory (Resources):
src/main/resources/application.properties: Where Database connection and network port are configured.
src/main/resources/static/: Place all frontend interface files here for Tomcat to recognize:
index.html (Main interface).
style.css (Styling).
app.js (Shortcut key capture logic and Frontend API handling).

Database Directory (Optional):
database/portfolio_db.sql: Database backup file for testing.

Installation & Run Guide

Step 1: Initialize Database
Open your PostgreSQL management software (e.g., pgAdmin).
Create a new Database named portfolio_db.
(Optional) Run the database/portfolio_db.sql file to have sample data ready. If not, Spring Boot will automatically create empty tables thanks to the Hibernate mechanism.

Step 2: Connection Configuration
Open the src/main/resources/application.properties file and edit the PostgreSQL password to match your computer:

Properties:
spring.datasource.url=jdbc:postgresql://localhost:5432/portfolio_db
spring.datasource.username=postgres
spring.datasource.password=123456 # <-- Change the password here
spring.jpa.hibernate.ddl-auto=update

Step 3: Start the Server
If using an IDE (IntelliJ/Eclipse): Open the project, navigate to the DemoApplication.java file, and click the Run button (green triangle).
If using Terminal: Open the Terminal at the directory containing the pom.xml file and type the command:

Bash:
mvn spring-boot:run

When the Terminal shows the text "Started DemoApplication...", the Server has successfully started.

Usage Instructions
Open your browser and visit: http://localhost:8080 to view the CV.
To enable edit mode (Admin), sequentially type the following hidden shortcut on your keyboard:
Shift + P + H + B + P
Log in using the account (default): admin / 123456.
Click directly on the text segments to edit, or click on the avatar to crop the image.
Press the Save Configuration (Luu Cau Hinh) button for the system to sync data down to PostgreSQL.