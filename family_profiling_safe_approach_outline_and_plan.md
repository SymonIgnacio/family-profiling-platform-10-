# Family Profiling System Outline and Plan

> Recheck note as of March 25, 2026:
> This file remains the baseline safe-approach reference document.
> Current implementation status should be tracked in `family_profiling_safe_approach_similarity_checklist.md` and `family_profiling_alignment_plan.md`.
> After recheck, the implemented system is broadly aligned to this outline, with the main remaining gaps centered on CSV commit parity, rollout documentation, pilot validation, and applying the latest Prisma schema to a running database.

## Working approach
We will use the **safe approach**:

### Phase 1: Strict 1:1 digital data capture
The system will first capture the same fields found in the current Family Profiling Form.

This phase focuses on:
- accurate encoding of the existing paper form
- clean CSV/XLSX-based data input and data management
- basic dashboards and summary analytics
- preserving the current process before changing it

### Phase 2: Smart system enhancements
Once Phase 1 is stable, the system can add:
- validation improvements
- risk flags
- vulnerability scoring
- follow-up tracking
- better analytics and area summaries

This is the safest path because it avoids changing the form structure too early while still preparing the system for future growth.

---

# 1. System overview

## Proposed system name
**Family Profiling Data Management and Analytics System**

## What the system is
A digital system that converts the Family Profiling Form into a structured data collection, encoding, reporting, and analytics platform.

It will allow the organization to:
- encode family profiling forms digitally
- upload and manage encoded data using CSV/XLSX
- store household and family member records in one system
- produce dashboards and summary reports
- prepare the data for future smart features like risk flags and follow-up tracking

## Main system purpose
The main purpose of the system is to make family profiling data:
- easier to encode
- easier to organize
- easier to clean
- easier to analyze
- easier to use for planning and reporting

Instead of keeping information only in paper form or scattered spreadsheets, the system creates a more reliable and searchable community data source.

---

# 2. Purpose of the system

## General purpose
To digitize the Family Profiling Form and transform the collected data into structured records, CSV/XLSX datasets, dashboards, and analytics for community planning and organizational decision-making.

## Specific purposes
- preserve the exact data captured by the current paper form
- reduce manual encoding problems and duplicate records
- support structured import and export through CSV/XLSX
- generate summary dashboards for household, health, education, livelihood, and environmental data
- build a reliable baseline database for future interventions and follow-ups

---

# 3. Relevance of the system

## Relevance to the community
The system is relevant to the community because it helps identify actual household needs in a more organized and evidence-based way.

It helps the community by making it easier to see:
- which households lack basic services
- which families may have health and nutrition concerns
- which school-age children may not be enrolled
- which households have livelihood difficulties
- which homes are exposed to flood or sanitation risks
- which households include senior citizens or persons with disability

This improves the quality of community needs assessment and helps programs become more targeted.

## Relevance to the organization
The system is relevant to the organization because it improves how data is collected, managed, and used.

It helps the organization by:
- reducing dependence on paper records alone
- organizing family profiling data in a structured way
- making reporting faster and more consistent
- supporting evidence-based planning
- helping identify trends by area or household type
- preparing the organization for future case tracking and smarter interventions

---

# 4. Scope and focus of the proposed system

## Main focus of this version
This version should stay focused on three core functions:

### A. Data encoding and input
The system must allow the organization to capture form data accurately and consistently.

### B. CSV/XLSX-based data management
The system must support practical spreadsheet workflows because encoding and reporting often depend on CSV and Excel files.

### C. Dashboards and analytics
The system must turn encoded records into useful summaries, charts, and insights.

## What this first version is not focused on yet
To keep the project realistic, the first version should not prioritize:
- advanced GIS mapping
- full case management
- predictive analytics
- mobile offline app complexity
- automated referrals

These can be added later after the data foundation is stable.

---

# 5. Users of the system

## 1. Encoder / Field staff
These users are responsible for entering data into the system.

### Main tasks
- encode paper forms into the system
- upload CSV/XLSX files when needed
- review encoded records for completeness
- correct input errors before submission

## 2. Supervisor / Reviewer
These users are responsible for reviewing the quality and completeness of the encoded data.

### Main tasks
- review submitted household records
- check for missing or inconsistent values
- monitor submission progress
- review area summaries and dashboard results

## 3. Admin
These users manage the system setup and data structure.

### Main tasks
- manage user accounts and permissions
- manage dropdown lists and categories
- manage import/export settings
- maintain reporting templates
- oversee the full data repository

## 4. Decision-maker / Program lead
These users mainly use the dashboard and reports.

### Main tasks
- review analytics results
- identify priority needs by area
- use reports for planning and presentations
- support program targeting and resource allocation

---

# 6. User roles and permissions

## Encoder role
Can:
- create records
- edit records
- upload CSV/XLSX files
- validate encoded data before submission
- view assigned records

## Supervisor role
Can:
- view all records
- review encoded submissions
- approve or return records for correction
- view dashboards and summaries
- filter data by area, period, or category

## Admin role
Can:
- manage all users
- manage system configuration
- manage imports and exports
- access all dashboards
- manage archival and backup processes

## Viewer role
Can:
- view approved dashboards
- access summary analytics
- view reports without editing raw records

---

# 7. Core entities of the system

## 1. Household
The main family record.

### Sample contents
- household ID
- head of household
- address
- sector/category
- contact information
- interview date
- interviewer

## 2. Family member
Each individual member linked to a household.

### Sample contents
- full name
- sex
- age
- relationship to head
- civil status
- education
- occupation
- monthly income

## 3. Household conditions
Stores home and environmental information.

### Sample contents
- type of house
- electricity
- internet
- water source
- toilet facility
- waste disposal
- flood-prone status
- flood monitoring access

## 4. Health and nutrition record
Stores health-related household information.

### Sample contents
- meals per day
- signs of malnutrition
- weekly food budget
- food storage
- access to healthcare
- health insurance
- illness in the household
- pregnancy
- prenatal care
- recent birth
- vaccination status
- sleep pattern

## 5. Education record
Stores school-related household data.

### Sample contents
- all school-age children enrolled
- reason for non-enrollment

## 6. Livelihood record
Stores household economic information.

### Sample contents
- main source of income
- income sufficient for monthly needs
- government assistance received

## 7. Social participation record
Stores social and inclusion indicators.

### Sample contents
- community organization involvement
- presence of elderly
- presence of person with disability
- transportation mode
- available devices at home

## 8. Visit or encoding record
Stores each encoding or interview event.

### Sample contents
- encoding date
- encoded by
- submission status
- reviewer status
- notes

## 9. Consent record
Stores consent and acknowledgment details.

### Sample contents
- consent status
- date acknowledged
- interviewee name
- interviewer name

## 10. Dashboard summary dataset
A prepared analytics layer derived from the encoded records.

### Sample contents
- total households
- households by area
- service access counts
- education counts
- health counts
- livelihood counts

---

# 8. What the entire system does

The system performs the following end-to-end functions:

## 1. Captures data
It captures the same information from the Family Profiling Form in digital format.

## 2. Encodes records
It allows users to enter records manually or upload encoded datasets through CSV/XLSX.

## 3. Validates data
It checks whether important fields are missing, inconsistent, or duplicated.

## 4. Stores structured records
It organizes household data, family member data, and section-based records in one system.

## 5. Prepares datasets
It converts encoded records into structured tables that can be exported and analyzed.

## 6. Produces dashboards
It generates visual summaries for reporting and decision-making.

## 7. Supports analytics
It helps users compare areas, categories, and community conditions using filters and summary views.

## 8. Prepares for future expansion
It creates a strong data foundation for future risk scoring, follow-up tracking, and intervention monitoring.

---

# 9. Data input and encoding design

## A. Manual encoding
This is the most direct Phase 1 method.

### Process
1. Encoder opens a digital household form.
2. Encoder enters the same data found in the paper form.
3. Encoder saves or submits the record.
4. Supervisor reviews the record.

### Advantages
- close to the current paper process
- easier for strict 1:1 capture
- lower risk of data structure mismatch

## B. CSV/XLSX import
This is the most practical bulk-input method.

### Purpose
To allow encoded data from spreadsheets to be uploaded into the system.

### Possible use cases
- past paper forms were already encoded in Excel
- staff prefer batch encoding in spreadsheets
- the organization needs to migrate historical data

### Recommended import setup
Use separate templates for:
- household master data
- family member data
- optional section datasets if needed

### Recommended import rules
- each row must have a unique Household ID
- member records must link to the correct Household ID
- required columns must be enforced
- invalid values must be flagged during import
- duplicate rows must be detected

## C. CSV/XLSX export
This supports reporting and backup.

### Uses
- data cleaning in Excel
- report preparation
- sharing summary data internally
- archival and backup

---

# 10. Suggested spreadsheet structure

## Option 1: Single master sheet
All data in one wide spreadsheet.

### Best for
- simple pilot projects
- small datasets
- easy manual viewing

### Limitation
Can become messy and repetitive, especially with many family members.

## Option 2: Multi-sheet workbook
Recommended approach.

### Sheet 1: Households
Contains household-level data.

### Sheet 2: Family Members
Contains one row per family member.

### Sheet 3: Health and household conditions
Contains household-level section data.

### Sheet 4: Education and livelihood
Contains household-level summary fields.

### Sheet 5: Social participation and consent
Contains inclusion and acknowledgment fields.

### Why this is better
- more structured
- easier to validate
- easier to import into a database
- easier to maintain data quality

## Option 3: Normalized import package
Best for future-ready design.

### Structure
- households.csv
- members.csv
- household_conditions.csv
- health_nutrition.csv
- education.csv
- livelihood.csv
- social_participation.csv
- consent.csv

### Best for
- scalable system design
- future analytics work
- better database compatibility

## Recommended choice
For the safe approach, use:
**Phase 1 input = multi-sheet XLSX template**
and
**Phase 1 export = CSV/XLSX summary outputs**

---

# 11. Dashboard and analytics focus

## Main dashboard goal
The dashboard should help users quickly understand the condition of households and communities using encoded data.

## Recommended dashboards

### 1. Household overview dashboard
Shows:
- total households encoded
- total family members encoded
- households by area
- households by sector/category
- submission and review status

### 2. Housing and environment dashboard
Shows:
- house type distribution
- electricity access
- internet access
- water source distribution
- toilet facility distribution
- waste disposal methods
- flood-prone households

### 3. Health and nutrition dashboard
Shows:
- meals per day patterns
- households with signs of malnutrition
- households with healthcare access issues
- households without health insurance
- pregnancy and recent birth counts
- common illness or care-seeking patterns

### 4. Education dashboard
Shows:
- households with school-age children
- households with non-enrolled children
- top reasons for non-enrollment

### 5. Livelihood dashboard
Shows:
- main income source categories
- households reporting insufficient income
- government assistance coverage

### 6. Social participation and inclusion dashboard
Shows:
- households involved in community organizations
- households with elderly members
- households with persons with disability
- transportation access patterns
- device availability at home

## Useful dashboard filters
- barangay
- purok/sitio
- date encoded
- sector/category
- reviewer status
- household status

## Useful analytics outputs
- counts
- percentages
- cross-tab summaries
- trend comparisons by area
- top problem categories

---

# 12. Proposed system modules

## Module 1: Authentication and user management
For user login and role-based access.

## Module 2: Household encoding module
For entering 1:1 household form data.

## Module 3: Family member encoding module
For entering repeatable family member data.

## Module 4: CSV/XLSX import module
For bulk upload of encoded records.

## Module 5: Data validation module
For checking completeness, required fields, duplicates, and invalid values.

## Module 6: Record review module
For supervisor review and approval.

## Module 7: Dashboard and analytics module
For charts, filters, and summary reports.

## Module 8: Export and reporting module
For generating CSV/XLSX exports and printable summaries.

## Module 9: Audit and activity logs
For tracking who encoded, edited, reviewed, or exported data.

---

# 13. Implementation outline

## Phase 1: Form replication and structured encoding
### Goals
- replicate the paper form digitally
- define all fields and answer types
- create household and member records
- create import-ready spreadsheet templates

### Outputs
- field dictionary
- encoding screens
- XLSX template
- CSV template set

## Phase 2: Data validation and review workflow
### Goals
- add required-field checks
- add duplicate detection
- add import validation
- add supervisor review flow

### Outputs
- validation rules
- import error handling
- approval workflow

## Phase 3: Dashboards and analytics
### Goals
- create summary dashboards
- add filters and area views
- generate exportable reports

### Outputs
- dashboard views
- analytics summaries
- export-ready reports

## Phase 4: Smart enhancements later
### Goals
- add risk flags
- add vulnerability categories
- add follow-up tracking

### Outputs
- flagged household views
- priority household list
- follow-up module

---

# 14. Development plan

## Step 1: Form-to-data mapping
Map every field in the PDF form into digital fields.

### Deliverable
A complete field inventory with:
- field name
- label
- type
- options
- required status
- household-level or member-level assignment

## Step 2: Data model design
Design how household, member, and section records connect.

### Deliverable
Entity relationship structure and import schema.

## Step 3: Spreadsheet template design
Create the official CSV/XLSX templates for encoding and import.

### Deliverable
Approved template workbook and import guide.

## Step 4: Encoding interface design
Build the manual data entry screens.

### Deliverable
Household encoding pages and review pages.

## Step 5: Import and validation design
Build CSV/XLSX upload, preview, and validation workflow.

### Deliverable
Import rules and validation messages.

## Step 6: Dashboard design
Build the first analytics and summary views.

### Deliverable
Dashboard wireframes and chart definitions.

## Step 7: Testing and pilot rollout
Test encoding flow, imports, exports, and dashboards using sample records.

### Deliverable
Pilot test findings and revised version.

---

# 15. Recommended deliverables

## Documentation deliverables
- system overview
- scope and objectives
- entity list
- user and role definitions
- field dictionary
- validation rules
- spreadsheet import guide
- dashboard definitions

## Functional deliverables
- digital encoding form
- household and member record pages
- CSV/XLSX import tool
- CSV/XLSX export tool
- dashboard module
- review and approval workflow

---

# 16. Final recommendation

The best safe plan is to first build a system that is **strict in data capture** and **practical in spreadsheet handling**.

That means:
- keep Phase 1 aligned with the paper form
- make CSV/XLSX import and export a major feature
- focus dashboards on descriptive analytics first
- add smart features only after the encoded data becomes stable and reliable

## Final direction
This project should be positioned as a:

## **Family Profiling Data Management and Analytics System**

A system designed to replicate the current family profiling form digitally, support structured encoding through manual input and CSV/XLSX workflows, and generate dashboards and analytics that help the organization understand community needs more clearly.
