
# Slide 1: Title Slide

<div style="text-align: center;">

<br/><br/><br/>

# **TICKIT – UNIFIED BOOKING SYSTEM**

## INTEGRATING DINING, EVENTS, AND DEALS INTO ONE SEAMLESS EXPERIENCE

<br/><br/><br/>

**Presented By:**
- D. Guna Vardhan
- M. Rohan
- M. Venkata.Kartheek
- T. Ruthvik

</div>

---

# Slide 2: 01 - INTRODUCTION

**What it is:**
Tickit is a full-stack, role-based web platform designed to unify the booking experience for urban lifestyles. It seamlessly integrates restaurant reservations, event ticketing (movies, concerts), and shopping deals into a single, cohesive application. It provides separate, feature-rich portals for Customers, Vendors (Event/Restaurant Managers), and Administrators.

**Why it was built:**
- To eliminate the fragmented user experience of juggling multiple apps for planning a day or night out.
- To centralize bookings, payments, and user preferences, saving time and reducing complexity.
- To create a single source of truth for all of a user's leisure activities, from movie tickets to dinner reservations.
- To provide vendors with a simple, unified platform to manage their listings and reach a wider audience.

**Relevance:**
In today's fast-paced digital world, convenience is paramount. Tickit addresses the real-world problem of "app fatigue" by offering a one-stop solution for planning and booking. It simplifies the user journey, boosts vendor visibility, and introduces smart features like AI-powered recommendations to enhance the overall experience.

---

# Slide 3: 02 - COMPARISON OF EXISTING PROJECTS

**Existing Solutions Analyzed:**
1. BookMyShow (Event & Movie Ticketing)
2. Dineout / Zomato (Restaurant Reservations)
3. Nearbuy / Groupon (Local Deals & Offers)

**Common Strengths:**
- Deep specialization in a single domain.
- Large, established user bases.
- Robust feature sets for their specific niche.

**Major Missing Features:**
- No cross-platform integration (e.g., book a movie and a nearby restaurant in one flow).
- No combined payment gateway for multiple services.
- Fragmented user profiles and preferences across different apps.
- Limited or no AI recommendations that span different activity types.

**Why Tickit Stands Out:**
Tickit introduces:
- **A Unified Multi-Service Platform**
- **AI-Powered Cross-Domain Recommendations**
- **Combined Payment System (Single Checkout)**
- **Real-Time Notifications** for all services
- **Dedicated Portals** for Customers, Vendors, & Admins
- **Favorites & Watchlist** across all categories

Tickit fills the gap by creating a holistic ecosystem for urban entertainment and dining.

---

# Slide 4: 03 - OUR APPROACH

**AGILE DEVELOPMENT**

**1. Stakeholder-Driven Sprints**
We gathered requirements from three key stakeholder groups: urban users seeking convenience, vendors (restaurants, event organizers) wanting to manage listings, and platform administrators needing oversight. These were translated into user stories for our backlog.

**2. Sprint-Based Implementation**
Each sprint delivered a core piece of functionality:
- **Sprint 1:** Core User Authentication, Role Setup & Firebase Integration.
- **Sprint 2:** Implemented separate modules for Movies, Events, & Dining, including listings and detail pages.
- **Sprint 3:** Integrated the unified booking flow, simulated payment gateway, and user profile features (favorites, booking history).
- **Sprint 4:** Developed Admin and Vendor management panels and AI-powered reminder generation.

**3. Continuous Feedback Loops**
Regular demos and testing helped us uncover critical needs, such as:
- Need for a powerful, unified global search.
- A seamless checkout flow regardless of booking type.
- Robust user and role management for admins.
- City-based filtering using geolocation.

These insights were dynamically added to our backlog to refine the final product.

---

# Slide 5: 04 - CORE SYSTEM ARCHITECTURE

**THREE-TIER ROLE-BASED SYSTEM:**

**01. Admin (Top Level)**
- Manages users, vendors, and system-wide settings.
- Approves manager/vendor requests.
- Oversees analytics, promotions, and announcements.

**02. Vendor (Mid Level)**
- **Event Managers:** Manage events, artists, and ticket categories.
- **Restaurant Managers:** Manage menus, tables, and timings.
- View bookings and occupancy.

**03. Customer (End User)**
- Book tickets/tables, manage profile, view history.
- Receive recommendations and notifications.

**OVERALL ARCHITECTURE DIAGRAM**

<div style="text-align: center; font-weight: bold; margin: 20px 0;">

<div style="border: 2px solid #fff; padding: 10px; display: inline-block; border-radius: 10px;">
    USER UI<br/>
    <span style="font-size: 0.8em; font-weight: normal;">(Customers / Vendors / Admins)</span>
</div>

<div style="font-size: 24px;">↓</div>

<div style="border: 2px solid #fff; padding: 10px; display: inline-block; border-radius: 10px;">
    FRONTEND<br/>
    <span style="font-size: 0.8em; font-weight: normal;">(React.js + Tailwind CSS + TypeScript)</span>
</div>

<div style="font-size: 24px;">↓</div>

<!-- Backend Block mimicking the image structure -->
<div style="display: flex; justify-content: center; gap: 20px;">
    <div style="border: 2px solid #fff; padding: 10px; width: 200px; border-radius: 10px;">
        FIREBASE AUTH<br/>
        <span style="font-size: 0.8em; font-weight: normal;">(Login, Role Assignment, Session Management)</span>
    </div>
    <div style="border: 2px solid #fff; padding: 10px; width: 200px; border-radius: 10px;">
        CLOUD FIRESTORE<br/>
        <span style="font-size: 0.8em; font-weight: normal;">(Movies, Events, Restaurants, Bookings, Users, Requests)</span>
    </div>
    <div style="border: 2px solid #fff; padding: 10px; width: 200px; border-radius: 10px;">
        FIREBASE CLOUD FUNCTIONS<br/>
        <span style="font-size: 0.8em; font-weight: normal;">(Automated Notifications, AI Reminders, Payment Processing)</span>
    </div>
</div>

<div style="font-size: 24px;">↓</div>

<div style="border: 2px solid #fff; padding: 10px; display: inline-block; border-radius: 10px;">
    DASHBOARD & ANALYTICS<br/>
    <span style="font-size: 0.8em; font-weight: normal;">(Role-based dashboards for Admin, Vendor & Customer)</span>
</div>

</div>

---

# Slide 6: 05 - METHODOLOGY

**Technologies Used**
- **Frontend:** React + Tailwind CSS
- **Backend/Database:** Firebase (Firestore, Auth, Storage)
- **AI Features:** Google Gemini API
- **Notifications:** Firebase Cloud Messaging (FCM)
- **Version Control:** Git / GitHub

**Backend Data Layers (Firestore Collections)**
- **`users` Table:** Central user identity, roles, favorites, watchlist, notification preferences.
- **`movies`, `events`, `restaurants`, `theatres`:** Core content collections.
- **`bookings`:** Operational table for all reservations and ticket purchases.
- **`managerRequests`:** Tracks vendor role requests for admin approval.
- **`promotions`, `announcements`:** System-wide data managed by admins.
- **`notifications`:** User-specific alerts and reminders.

---

# Slide 7: 06 - METHODOLOGY (FLOW)

**STEP-BY-STEP WORKFLOW (EXAMPLE: MOVIE BOOKING)**

**A. User Login / Selection**
Firebase Auth validates the user. The user browses movies and selects a showtime.

**B. Seat Selection**
React renders the `MovieBookingPage`, displaying an interactive seat map with available, booked, and selected states.

**C. User Action (Proceed to Pay)**
User confirms seat selection. The total price is calculated. The app navigates to the unified `CheckoutFlow` component.

**D. Backend Processing**
The checkout flow simulates a payment gateway interaction. On successful payment, a new document is created in the `bookings` collection in Firestore with all relevant details.

**E. Notifications**
- A browser notification is triggered instantly for immediate feedback.
- A new notification document is created in Firestore, appearing in the user's profile.
- An email simulation is logged to the console for users who have opted-in.

**F. UI Update**
The user is redirected to a success page and can immediately see the new booking in their "Booking History" on their profile page.

---

# Slide 8: 07 - KEY FEATURES

**ADMIN & VENDOR**

**Admin Features**
- **Analytics Dashboard:** View total revenue, bookings, and user stats.
- **User Management:** View all users, edit roles, and restrict or delete malicious accounts.
- **Content Management:** Full CRUD control over movies, theatres, and other core data.
- **Manager Approval System:** Approve or reject requests from users wanting to become vendors.
- **System-Wide Promotions:** Create and manage discount codes.
- **Global Announcements:** Post banners that are visible to all users.

**Vendor Features (Event & Restaurant Managers)**
- Create, update, and delete their own listings (events or restaurants).
- View a list of their managed properties.
- (Future Scope) Access a dedicated dashboard with booking stats and revenue for their listings.

---

# Slide 9: 08 - KEY FEATURES

**CUSTOMER & SYSTEM**

**Customer Features**
- **Unified Global Search:** Instantly search across all movies, events, and restaurants.
- **Geolocation Filtering:** Automatically view content relevant to your selected city.
- **Favorites & Watchlist:** Save items across all categories for later.
- **Seamless Booking:** A consistent booking and checkout experience for any service.
- **Detailed Profile:** Manage personal info, view booking history, and set notification preferences.
- **AI-Powered Reminders:** Generate and save smart reminders for upcoming bookings using the Gemini API.

**System Features**
- **Multi-user Authentication** with Role-Based Access Control (RBAC).
- **Real-time Push Notifications** via Firebase Cloud Messaging.
- **Secure (Simulated) Payment Processing**.
- **Responsive Design** with Light/Dark theme support.
- **Data Seeding** for easy setup and demonstration.

---

# Slide 10: 09 - NOVELTY: AI REMINDERS & UNIFIED EXPERIENCE

**WHY IT'S NEEDED**
Traditional booking systems are fragmented. A user needs multiple apps to plan an evening out, leading to a disconnected experience. Manually setting reminders for each booking is tedious and easy to forget.

**TICKIT INNOVATION**

**1. A TRULY UNIFIED PLATFORM**
- Users can discover a new movie, book tickets, and reserve a table at a nearby restaurant for after the show—all within Tickit, all in one seamless flow.

**2. AI-POWERED REMINDERS**
- In their profile, a user can click a "Set Reminder" button on any upcoming booking.
- This action triggers a call to the **Google Gemini API**.
- A prompt is sent with the booking details (e.g., "Movie: Kalki 2898-AD", "Date: July 28, 2024", "Time: 7:00 PM").
- Gemini generates a friendly, natural language reminder message.
- This message is saved as a new notification in the user's profile, ensuring they never miss an event.

**3. LIVE OCCUPANCY & SEATMAPS**
- Seat maps for movies and events update in real-time as bookings are made, preventing double-booking and showing users an accurate view of availability.

---

# Slide 11: 10 - FUTURE SPRINTS & CONCLUSION

**Planned Enhancements**
- **Mobile App (React Native):** A dedicated mobile application for iOS and Android.
- **Deeper AI Integration:** A "Plan My Day" feature that suggests a full itinerary (e.g., event + dining + deals) based on user preferences.
- **Advanced Vendor Analytics:** Detailed dashboards for vendors to track their performance, revenue, and customer demographics.
- **Social Integration:** Allow users to share their bookings and invite friends.
- **Live Map Integration:** Show restaurant and event locations on an interactive map with directions.

**CONCLUSION**
Tickit successfully digitizes and unifies the urban booking experience, making management and planning faster, smarter, and more transparent. Our agile development approach ensured that practical, real-world needs were met. With a secure, scalable Firebase architecture and unique features like the Gemini API-powered reminders, Tickit stands out as an advanced, user-centric solution. Future sprints will focus on enhancing personalization, analytics, and social connectivity.

---

# Slide 12: THANK YOU

<div style="text-align: center;">

<br/><br/><br/>

# **THANK YOU**

<br/><br/>

**PRESENTED BY**

- D. Guna Vardhan
- M. Rohan
- M. Venkata.Kartheek
- T. Ruthvik

</div>
