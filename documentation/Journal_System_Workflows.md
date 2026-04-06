# Intelligent Food Recommendation and Negotiation System
## Comprehensive System Documentation & Workflows

**Intended Use**: This documentation is structured for academic journal submission, detailing the architecture, modular components, and systemic workflows of an AI-powered personalized dietary and food delivery marketplace.

---

## 1. Abstract
The personalized Food Recommendation System is a comprehensive web-based application built on the MERN stack (MongoDB, Express, React, Node.js). It bridges the gap between clinical dietary guidelines and daily food consumption. By utilizing advanced Large Language Models (LLMs) such as Google Gemini, the platform dynamically generates tailored meal plans based on individual patient parameters (BMI, physiological constraints, allergies). Furthermore, it establishes a negotiation-based marketplace connecting patients with specialized Home Kitchens to cater specifically to strict dietary needs, effectively creating a closed-loop health ecosystem spanning from clinical recommendation to home delivery.

---

## 2. System Architecture & Tech Stack

### 2.1 Technology Stack
- **Frontend Presentation Layer**: React.js 19 built with Vite, styled with Tailwind CSS for responsive mobile-first design. State management is handled through Zustand.
- **Backend Application Layer**: Node.js and Express.js providing robust REST API routes.
- **Database Layer**: MongoDB managed via Object Data Modeling (Mongoose). It supports geospatial indexing (`2dsphere`) to support location-based querying in the future.
- **AI Integration**: Google Generative AI (Gemini) SDK.

### 2.2 System Modules
1. **Identity & Access Management (IAM)**: Secured primarily via JSON Web Tokens (JWT) and Bcrypt hashing. It strictly implements Role-Based Access Control (RBAC) identifying users as `patient`, `doctor`, `homeKitchen`, or `admin`.
2. **Profiling Engine**: A rigorous health profiling system parsing biomarkers, tracking BMI via virtual mongoose schemas, and mapping 'disease conditions', 'allergies', and 'disliked items'.
3. **AI Recommendation Engine**: Dynamically engineers prompt contexts combining physiological variables to fetch statistically grounded, nutritionally-balanced daily and weekly meal allocations.
4. **Interactive AI Chatbot**: Serves as a real-time dietician assistant. It passes the patient's bio-profile and most recent generated meal plan as conversational context, securing clinically relevant answers.
5. **Kitchen Bidding & Order Management**: A multi-phased state machine allowing bespoke meal order placements, iterative quoting, and fulfillment tracking.

---

## 3. Data Models (Schemas)

* **User**: Core authentication unit. Contains Name, Email, Password (hashed), Role, Geolocation, and Approval Status.
* **PatientProfile**: Linked 1:1 with User. Captures Age, Height, Weight, Activity Level, Medical Summary, Allergies, Blood Group, and dynamically calculates BMI.
* **MealPlan**: Linked to PatientProfile. Contains AI-generated daily diets segmented into Breakfast, Lunch, Snacks, and Dinner. Features deep validation methods to calculate exact macroscopic adherence (Proteins, Fats, Carbs, Calories).
* **Order**: Represents the marketplace contract. Linked to Patient and HomeKitchen. Tracks food item descriptions, requested nutritional constraints, delivery address, agreed price, and tracks progression through an 8-stage state machine (`pending` -> `quoted` -> `accepted` -> `preparing` -> `out_for_delivery` -> `delivered`).

---

## 4. System Workflows

The following represent the core sequence of operations within the system algorithm.

### 4.1 AI Meal Plan Generation Workflow
This workflow highlights how raw patient parameters are transposed into daily actionable diets.
1. **Trigger**: Patient navigates to the 'Meal Plan' dashboard and requests a multi-day plan (e.g., 7 days).
2. **Context Assembly**: The Backend fetches the `PatientProfile` (BMI, health goal, disease condition, dietary preference, allergies).
3. **AI Invocation**: The backend utilizes the `GeminiClient` to dispatch an engineered prompt strictly demanding a JSON representation of nutritional items constrained by the patient's dietary limitations.
4. **Validation and Storage**: The response is parsed; macroscopic data (total calories, proteins, vs individual meal sum) is mathematically validated using schema instance methods.
5. **Fulfillment**: The `MealPlan` document is saved into the database and fed back to the client interface for rendering.

### 4.2 Home Kitchen Negotiation & Order Lifecycle
A primary feature of the application is a peer-to-peer ecosystem prioritizing food safety and bespoke requests over mass production.
1. **Requisition (Patient)**: Patient submits a meal request targeting a specific Home Kitchen. They append the "foodItem" (e.g., Low-Sodium Broth) and "cookingNotes" (e.g., "no salt, high protein"). Status is set to `pending`.
2. **Review & Quote (Home Kitchen)**: The Home Kitchen evaluates the algorithmic request and proposes a feasible preparation `price`. They update the system which shifts the status to `quoted`.
3. **Consent (Patient)**: Patient reviews the quote. If feasible, the Patient validates the order. Status updates to `accepted`.
4. **Preparation & Delivery**: The Home Kitchen commences cooking, toggling the status to `preparing`. Once handed over to logistics, it becomes `out_for_delivery`, culminating finally in `delivered`.

### 4.3 Context-Aware LLM Chatbot Workflow
1. **Query Origin**: Patient types a specific dietary question (e.g., "Can I add salt to today's lunch?").
2. **Context Resolution**: The API queries MongoDB for `PatientProfile` and fetches the `MealPlan` generated closest to `Date.now()`.
3. **Inference**: The system injects the historical conversational history, the patient's known allergies (System Prompting), and the current meal plan into the Gemini inference sequence.
4. **Response**: The LLM outputs personalized advice guaranteeing it won't contradict established medical limitations mapped in the user's profile.

### 4.4 Clinical Oversight Workflow (Doctor Access)
1. **Access Control Verification**: The system intercepts the route to ensure the requester token encodes a `role` of `doctor`.
2. **Patient Lookup**: Doctor queries a specific patient utilizing their standard profile.
3. **Diagnostic Read & Write**: Doctor retrieves complete historical MealPlans mapped to the user, identifying if specific nutritional pathways succeeded in managing the mapped disease conditions. The Doctor can also manually instruct the system to regenerate a meal plan bypassing patient self-service limitations.

---

## 5. Security & Environment Architecture

To ensure data sovereignty and clinical privacy, the application enforces:
- **Environment Isolation**: Complete separation of database endpoints (`MONGODB_URI` vs `MONGODB_TEST_URI`).
- **Cryptographic Hashing**: Standardized `bcrypt` architecture using minimum 12-round salted hashing.
- **Stateless Authorization**: Expiration-controlled JWT architecture limiting session longevity and dictating strict CORS policies across API routes. 

---

## 6. Conclusion
The intelligent Food recommendation framework successfully abstracts the complexity of strict caloric and macro-nutritional adherence by synergizing sophisticated ML text-generation capabilities with specialized health profiles. Accompanied by the peer-to-peer marketplace connecting rigid dietary requests with versatile Home Kitchens, the model represents a forward-thinking paradigm in digital personalized healthcare.
