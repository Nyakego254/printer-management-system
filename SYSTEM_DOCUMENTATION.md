Printer Management System

SYSTEM DOCUMENTATION

SUBMITTED BY,
YOUR FULL OFFICIAL NAME
YOUR ADMNO

A SYSTEM DOCUMENTATION SUBMITTED IN PARTIAL FULFILMENT FOR THE AWARD OF DIPLOMA IN ?????????????????????????? BY ZETECH UNIVERSITY

APRIL 2026

DECLARATION

I hereby declare that this project is my original work and has not been submitted for any other award in any institution.
Name: ...
Signature: ...
Date: ...

DEDICATION

Dedicated to my family, mentors, and instructors at Zetech University for their support.

ABSTRACT

DEFINITION OF KEY TERMS

- Printer dashboard
- Print job
- Maintenance log
- End-user, Admin
- REST API

ABBREVIATIONS AND ACRONYMS

- DB = Database
- UI = User Interface
- API = Application Programming Interface
- JWT = JSON Web Token

LIST OF FIGURES

LIST OF TABLES

TABLE OF CONTENTS

CHAPTER ONE: PROJECT PLANNING AND ANALYSIS
(WORKPLAN)
1.1	Statement of Problem
A paragraph saying the problem that the developed project will solve. (Focus on detailing the problem – how it affects the people in real life, and not the solution)

1.2	Study Justification
A paragraph saying how this project is a good fit for the problem discussed. What are the actual features that you’ve built for your project, solve the problem stated above

1.3	System Objectives
1.3.1	General Objective
(i)	To develop a web-based printer management system for facility administrators.

1.3.2	Specific Objectives
(i)	To implement printer inventory and health tracking.
(ii)	To implement print job queue, assignment, and status controls.
(iii)	To implement maintenance log records and status updates.
(iv)	To implement user authentication and role-based access.
1.4	Functional Requirements
User	Activity	Feature
Admin	-	Manage printers	-	CRUD printers
Operator	-	Manage print jobs	-	Add/update queue
Technician	-	Add maintenance logs	-	Record repair history
User	View stats	Dashboard KPI
Table 1.4 Functional Requirements Table

1.5	Breakdown of Tools & Resources to Be Used
1. Laptop: Windows 11, 16GB RAM, Node.js 18+
2. Frontend: HTML, CSS, vanilla JS + simple modular pages
3. IDE: Visual Studio Code
4. Backend: Node.js, Express, SQLite
5. Internet: 10 Mbps
6. Hardware: any PC with browser (no extra physical devices needed)

1.6 Project Schedule Breakdown
PROJECT MILESTONES
WEEKS	Project Planning & Analysis

(System Documentation: Coverpage & Chapter One)	Project Design & Modeling

(System Documentation Chapter Two)	Project Development & Testing

(System Documentation Chapter Three)	Project Deployment

(System Documentation Chapter Three)	Final Touches of System Documentation

(Preliminary Pages, Chapter Four & References)	Project Presentation
7-9 Jan				
12-16 Jan				
19-23 Jan				
26-30 Jan				
2-6 Feb				
9-13 Feb				
16-20 Feb				
23-27 Feb				
2-6 Mar				
9-13 Mar				
16-20 Mar				
23-27 Mar				
3rd April				
Table 1.6 Project Schedule Breakdown

Blue initially means that milestone has not achieved. Once you achieve that milestone, fill it with any other color of your choice to mean you’re done with that part. That helps you to monitor your own progress versus the time scheduled.
When printing, this page must be printed in LANDSCAPE as the rest is printed in portrait.

CHAPTER TWO: DESIGN AND MODELING
Transfer all the diagrams you used to design your system during milestone 3, to this chapter. Explain each diagram, have the diagram below the explanation, and a caption below the diagram

2.1 Introduction to Modelling
A paragraph telling the reader that in this chapter they’ll find designs and models that you drew to help you visualize the system before you started the development work, and the benefit you got from modelling your system before developing.

2.2 User Interface Models
2.2.1 log in

Fig 2.2.1 login page
2.2.2 Dashboard page

Fig 2.2.2 dashboard
2.2.3 printers page

Fig 2.2.3 printers
2.2.4 Print Queues

Fig 2.2.4 print queue
2.2.5 maintenance logs page

Fig 2.2.5 maintenance logs page
2.2.6 printers

Fig 2.2.6 printers
2.2.7 setting

Fig 2.2.7 setting
2.2.8 users

Fig 2.2.8 users

2.3 Logic Models
Diagrams of all the process architecture diagrams that you sketched to visualize how the system will work e.g. flowcharts, class diagrams, sequence diagrams, data flow diagrams, decision trees, etc..
Organize them into subheadings e.g. 2.3.1 Login Process Flowchart, 2.3.2 Purchase/Checkout Process Flowchart, 2.3.3 Class Diagram for the System, 2.3.4 From Enquiry Making to Enquiry Reply Flowchart
In each subheading, have the hand-sketched (or if you’ve used a drawing tool) design of that diagram, and a caption underneath the diagram

CHAPTER THREE: SYSTEM IMPLEMENTATION
(DEVELOPMENT, TESTING AND DEPLOYMENT)

This is where you report on your development journey e.g. from when you downloaded your IDEs, and coding, to implementing your database to deploying your system

3.1 Introduction
A paragraph telling the reader what they expect to see in this chapter – a journey of your development

3.2 User Interface Development
Your system has two sides – the user side (where different users can interact with the system) and the logic side.
Under this section you will screenshot all the User Interfaces you have built (login pages, sign up forms, report page, dashboard, etc.) and the code for them if you built them from scratch, e.g. a screenshot of the html and css code for sign up form.
Organize them into subheadings e.g. 3.2.1 Login Page Development (under this section, a brief explanation of what it’s been built for, a screenshot of the page and a caption underneath it, screenshots of its html and css code used to develop it, and captions underneath every screenshot)

3.3 Logic Development
3.3.1. auth.js login handling.

3.3.2.printers.js printer CRUD.

3.3.3printJobs.js queue.

3.3.4.database.js table schemas.

3.3.5.seed.js sample data.

3.4 Testing
- manual + API checks.
- smoke test:
  1. run `npm run dev`
  2. login admin/admin123
  3. create printer, create job, complete job, check stats.

3.5 Deployment
- local deployment:
  - `cd backend`, `npm install`, `npm run dev`
  - open `http://localhost:4000`
- optional mention no cloud deployment yet (or if you deploy to Render/Heroku add URL).

CHAPTER FOUR: CONCLUSION AND RECOMMENDATION
4.1 Conclusion
A paragraph summarizing chapter one, two and three. And finish by telling the reader what new things you learnt during the entire time developing your project, and challenges faced.

4.2 Recommendation
- future improvements:
  - bi-directional socket for live queue updates
  - external SMS/WhatsApp API for alerts
  - physical printer integration
  - biometric or RFID login
  - role-based permission hardening.

REFERENCES
A list of all the websites, articles, books, YouTube channels, AI Conversations (copy link address) that helped you during your project.
Format them in APA7 format, in alphabetical order.
A guide on referencing from web articles/tutorials: https://libraryguides.vu.edu.au/apa-referencing/7Webpages (see in-black-box)
A guide on referencing from social media articles: https://libraryguides.vu.edu.au/apa-referencing/7SocialMedia (see in-black-box)
A guide on referencing from conversations you had with AI e.g. ChatGPT: https://libraryguides.vu.edu.au/apa-referencing/generativeAI (scroll to end of page)

Done with references, now go back to PRELIMINARY PAGES (pages before chapter one), and fill those pages