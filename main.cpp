#include <iostream>
#include <vector>
#include <algorithm>
#include <string>
using namespace std;

/* ---------------------------
   Case-insensitive equals
----------------------------*/
bool equalsIgnoreCase(const string &a, const string &b) {
    if (a.size() != b.size()) return false;
    for (size_t i = 0; i < a.size(); i++) {
        if (tolower(a[i]) != tolower(b[i])) return false;
    }
    return true;
}

/* ---------------------------
   Skill
----------------------------*/
class Skill {
public:
    string name;
    int prof;
    Skill() {}
    Skill(string n, int p) : name(n), prof(p) {}
};

/* ---------------------------
   User
----------------------------*/
class User {
public:
    int id;
    string name;
    string location;
    vector<Skill> skills;

    User() {}
    User(int i, string n, string loc) : id(i), name(n), location(loc) {}

    void addSkill(string sn, int p) { skills.push_back(Skill(sn, p)); }

    void show() const {
        cout << "\nUser: " << name << " (#" << id << ")"
             << "\nLocation: " << location
             << "\nSkills: ";
        for (auto &s : skills)
            cout << s.name << "(" << s.prof << ") ";
        cout << "\n";
    }
};

/* ---------------------------
   Job
----------------------------*/
class Job {
public:
    int id;
    string title;
    string location;
    vector<string> required;

    Job() {}
    Job(int i, string t, string l, vector<string> r)
        : id(i), title(t), location(l), required(r) {}
};

/* ---------------------------
   JobEngine
----------------------------*/
class JobEngine {
public:
    struct Recommendation {
        Job job;
        int score;
        int percent;
        vector<string> matched;
    };

    vector<User> users;
    vector<Job> jobs;

    JobEngine() {
        jobs.push_back(Job(1, "Agricultural Technician", "Rural",
                           {"Farming", "Soil Analysis"}));

        jobs.push_back(Job(2, "IT Support Technician", "Urban",
                           {"Computer Basics", "Troubleshooting"}));

        jobs.push_back(Job(3, "Equipment Operator", "Rural",
                           {"Machine Operation", "Equipment Maintenance"}));

        jobs.push_back(Job(4, "Rural Healthcare Assistant", "Rural",
                           {"First Aid", "Patient Care"}));

        jobs.push_back(Job(5, "Digital Marketing Assistant", "Urban",
                           {"Social Media", "Content Creation"}));

        jobs.push_back(Job(6, "Solar Technician", "Rural",
                           {"Electrical Basics", "Panel Maintenance"}));
    }

    /* ---------------------------
       Add User
    ----------------------------*/
    void addUser() {
        int id, count;
        string name, loc;

        cout << "Enter User ID: ";
        cin >> id;
        cin.ignore();

        cout << "Enter Full Name: ";
        getline(cin, name);

        cout << "Location (Rural/Urban): ";
        getline(cin, loc);

        User u(id, name, loc);

        cout << "How many skills? ";
        cin >> count;
        cin.ignore();

        for (int i = 0; i < count; i++) {
            string sn;
            int p;
            cout << "Skill #" << i + 1 << ": ";
            getline(cin, sn);
            cout << "Proficiency (1-10): ";
            cin >> p;
            cin.ignore();

            u.addSkill(sn, p);
        }

        users.push_back(u);
        cout << "\nProfile Saved Successfully!\n";
        u.show();
    }

    /* ---------------------------
       Recommendation Calculation
    ----------------------------*/
    vector<Recommendation> calculate(User &u) {
        vector<Recommendation> out;

        for (size_t i = 0; i < jobs.size(); i++) {
            Job &j = jobs[i];

            if (j.location != u.location) continue;

            int score = 0;
            vector<string> matched;

            for (size_t k = 0; k < j.required.size(); k++) {
                string req = j.required[k];

                for (size_t m = 0; m < u.skills.size(); m++) {
                    Skill s = u.skills[m];

                    if (equalsIgnoreCase(req, s.name)) {
                        score += s.prof * 10;
                        matched.push_back(req);
                    }
                }
            }

            if (score > 0) {
                int maxPossible = j.required.size() * 100;
                int percent = (score * 100) / maxPossible;

                Recommendation r;
                r.job = j;
                r.score = score;
                r.percent = percent;
                r.matched = matched;

                out.push_back(r);
            }
        }

        sort(out.begin(), out.end(),
             [](const Recommendation &a, const Recommendation &b) {
                 return a.percent > b.percent;
             });

        return out;
    }

    /* ---------------------------
       Recommend
    ----------------------------*/
    void recommend() {
        if (users.empty()) {
            cout << "\nNo Users Added!\n";
            return;
        }

        cout << "\nEnter User ID to get recommendations: ";
        int uid;
        cin >> uid;

        User *target = NULL;

        for (size_t i = 0; i < users.size(); i++) {
            if (users[i].id == uid) {
                target = &users[i];
                break;
            }
        }

        if (target == NULL) {
            cout << "User not found.\n";
            return;
        }

        User &u = *target;

        cout << "\n=============================\n";
        cout << "Recommendations for " << u.name << "\n";
        cout << "=============================\n";

        vector<Recommendation> recs = calculate(u);

        if (recs.empty()) {
            cout << "No matching jobs.\n";
            return;
        }

        for (size_t i = 0; i < recs.size(); i++) {
            Recommendation r = recs[i];

            cout << "\nJob: " << r.job.title
                 << "\nLocation: " << r.job.location
                 << "\nScore: " << r.score
                 << "\nMatch: " << r.percent << "%";

            cout << "\nMatching Skills: ";
            for (size_t k = 0; k < r.matched.size(); k++)
                cout << r.matched[k] << " ";

            cout << "\nRequired Skills: ";
            for (size_t k = 0; k < r.job.required.size(); k++)
                cout << r.job.required[k] << " ";

            cout << "\n-----------------------\n";
        }
    }

    /* ---------------------------
       Menu
    ----------------------------*/
    void run() {
        while (true) {
            cout << "\n1. Add User\n2. Recommend Jobs\n3. Exit\nChoice: ";
            int c;
            cin >> c;

            if (c == 1) addUser();
            else if (c == 2) recommend();
            else if (c == 3) break;
            else cout << "Invalid choice\n";
        }
    }
};

/* ---------------------------
   main()
----------------------------*/
int main() {
    cout << "=== Job Recommendation System (Advanced C++ Version) ===\n";
    JobEngine app;
    app.run();
    return 0;
}
