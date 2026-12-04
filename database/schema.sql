-- Student Voice Portal - SQL Server
-- Open this file in SSMS and press Execute (F5). Safe to run more than once.

IF DB_ID('student_voice_portal') IS NULL
    CREATE DATABASE student_voice_portal;
GO

USE student_voice_portal;
GO

IF OBJECT_ID('dbo.Users') IS NULL
CREATE TABLE dbo.Users (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    name        NVARCHAR(50)  NOT NULL,
    email       NVARCHAR(100) NOT NULL UNIQUE,
    password    NVARCHAR(100) NOT NULL,   -- bcrypt hash
    role        NVARCHAR(10)  NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    isActive    BIT           NOT NULL DEFAULT 1,
    createdAt   DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME(),
    updatedAt   DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('dbo.Feedback') IS NULL
CREATE TABLE dbo.Feedback (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    title       NVARCHAR(150)  NOT NULL,
    description NVARCHAR(3000) NOT NULL,
    type        NVARCHAR(20)   NOT NULL CHECK (type IN ('Complaint', 'Suggestion')),
    category    NVARCHAR(50)   NOT NULL DEFAULT 'Other' CHECK (category IN (
                    'Academic Issues', 'Professors and Teaching Staff', 'Facilities',
                    'IT Services', 'Student Affairs', 'Exams', 'Other')),
    isAnonymous BIT            NOT NULL,
    priority    NVARCHAR(10)   NULL CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
    status      NVARCHAR(20)   NOT NULL DEFAULT 'Pending' CHECK (status IN (
                    'Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected')),
    department  NVARCHAR(100)  NULL,
    createdAt   DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    updatedAt   DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

-- Links feedback to its owner. studentId stays NULL for anonymous feedback.
IF OBJECT_ID('dbo.FeedbackIdentity') IS NULL
CREATE TABLE dbo.FeedbackIdentity (
    feedbackId  INT      NOT NULL PRIMARY KEY
                REFERENCES dbo.Feedback(id) ON DELETE CASCADE,
    ownerKey    CHAR(64) NOT NULL,
    studentId   INT      NULL REFERENCES dbo.Users(id),
    INDEX IX_FeedbackIdentity_ownerKey (ownerKey)
);
GO

IF OBJECT_ID('dbo.AdminResponses') IS NULL
CREATE TABLE dbo.AdminResponses (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    feedbackId  INT            NOT NULL REFERENCES dbo.Feedback(id) ON DELETE CASCADE,
    message     NVARCHAR(2000) NOT NULL,
    respondedBy INT            NOT NULL REFERENCES dbo.Users(id),
    createdAt   DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

IF OBJECT_ID('dbo.StatusHistory') IS NULL
CREATE TABLE dbo.StatusHistory (
    id             INT IDENTITY(1,1) PRIMARY KEY,
    feedbackId     INT           NOT NULL REFERENCES dbo.Feedback(id) ON DELETE CASCADE,
    previousStatus NVARCHAR(20)  NOT NULL,
    newStatus      NVARCHAR(20)  NOT NULL,
    updatedBy      INT           NOT NULL REFERENCES dbo.Users(id),
    adminNote      NVARCHAR(500) NULL,
    createdAt      DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

-- The login the application uses (must match DB_USER / DB_PASSWORD in .env)
IF SUSER_ID('svp_app') IS NULL
    CREATE LOGIN svp_app WITH PASSWORD = 'Svp@Local2026';
GO
IF USER_ID('svp_app') IS NULL
    CREATE USER svp_app FOR LOGIN svp_app;
GO
ALTER ROLE db_datareader ADD MEMBER svp_app;
ALTER ROLE db_datawriter ADD MEMBER svp_app;
GO
