/* ==========================================================================
   CYBER//OPS — Central Portfolio & Mission Data
   Source: Amal P M Resume (Strict factual accuracy, no invented metrics)
   ========================================================================== */

window.CYBEROPS_DATA = {
  profile: {
    name: "AMAL P M",
    handle: "OPERATOR // AMAL_PM",
    role: "Cybersecurity Analyst",
    location: "Ernakulam, Kerala, India",
    phone: "+91 9037412449",
    phoneHref: "tel:+919037412449",
    email: "amalmadhu6049@gmail.com",
    emailHref: "mailto:amalmadhu6049@gmail.com",
    linkedin: "https://linkedin.com/in/amalpm",
    github: "https://github.com/a24pm",
    resumePath: "public/AMAL_PM_Resume.pdf",
    resumeFilename: "AMAL_PM_Resume.pdf",
    summary:
      "B.Tech Computer Science graduate with five months of offensive cybersecurity training and hands-on exposure to network reconnaissance, vulnerability assessment, and Windows Active Directory enumeration in authorized lab environments. Familiar with Kali Linux, Nmap, Metasploit, LDAP, SMB, RPC, and Impacket. Seeking an entry-level Cybersecurity Analyst position.",
    availability: "Seeking Entry-Level Cybersecurity Analyst Role"
  },

  skillProficiencies: [
    { id: "nmap", name: "Nmap", level: "Intermediate", fillPct: 68 },
    { id: "wireshark", name: "Wireshark", level: "Beginner", fillPct: 36 },
    { id: "burp", name: "Burp Suite", level: "Beginner", fillPct: 36 },
    { id: "metasploit", name: "Metasploit", level: "Intermediate", fillPct: 68 },
    { id: "hydra", name: "Hydra", level: "Beginner", fillPct: 36 },
    { id: "john", name: "John the Ripper", level: "Beginner", fillPct: 36 },
    { id: "impacket", name: "Impacket", level: "Intermediate", fillPct: 68 },
    { id: "urlscan", name: "URLScan", level: "Beginner", fillPct: 36 },
    { id: "linux", name: "Linux", level: "Intermediate", fillPct: 68 },
    { id: "windows", name: "Windows", level: "Beginner", fillPct: 36 }
  ],

  radarTargets: [
    {
      id: "profile",
      label: "Player Profile",
      shortLabel: "PROFILE",
      sectionId: "profile",
      angleDeg: 35,
      radiusRatio: 0.42,
      sector: "SEC-01",
      summary: "Operator dossier, professional summary, and current role objective."
    },
    {
      id: "skills",
      label: "Technical Skills",
      shortLabel: "SKILLS",
      sectionId: "skills",
      angleDeg: 105,
      radiusRatio: 0.68,
      sector: "SEC-02",
      summary: "Interactive skill tree: Network Security, Tools, Active Directory, and OS."
    },
    {
      id: "training",
      label: "Training",
      shortLabel: "TRAINING",
      sectionId: "training",
      angleDeg: 170,
      radiusRatio: 0.56,
      sector: "SEC-03",
      summary: "OCSP 5-month offensive cybersecurity training & internship experience."
    },
    {
      id: "missions",
      label: "Practical Labs",
      shortLabel: "LABS",
      sectionId: "missions",
      angleDeg: 230,
      radiusRatio: 0.76,
      sector: "SEC-04",
      summary: "Mission Archive: AD Enumeration, Nmap Reconnaissance, and TryHackMe labs."
    },
    {
      id: "projects",
      label: "Projects & Certs",
      shortLabel: "PROJECTS",
      sectionId: "education",
      angleDeg: 292,
      radiusRatio: 0.62,
      sector: "SEC-05",
      summary: "Academic background (B.Tech CS), Infosys Springboard & CCNA prep."
    },
    {
      id: "contact",
      label: "Contact",
      shortLabel: "CONTACT",
      sectionId: "contact",
      angleDeg: 340,
      radiusRatio: 0.84,
      sector: "SEC-06",
      summary: "Direct communication channels, GitHub, LinkedIn, and Resume PDF."
    }
  ],

  skillCategories: [
    { id: "all", label: "All Systems" },
    { id: "network", label: "Network Security" },
    { id: "tools", label: "Security Tools" },
    { id: "ad", label: "Active Directory" },
    { id: "os", label: "Operating Systems" }
  ],

  /* Same skill data powers both the Technical Skills section and Interactive Skill Tree.
     No proficiency levels or percentages are invented. */
  skills: [
    // NETWORK SECURITY & SECURITY CONCEPTS
    {
      id: "tcpip",
      name: "TCP/IP",
      category: "network",
      groupLabel: "Networking",
      description:
        "Core internet protocol suite governing packet routing, addressing, and transport connections studied during networking and cybersecurity training.",
      related: ["dns", "ports-protocols", "nmap", "wireshark"],
      col: 1,
      row: 1
    },
    {
      id: "dns",
      name: "DNS",
      category: "network",
      groupLabel: "Networking",
      description:
        "Domain Name System resolution mechanisms and service discovery fundamentals in enterprise and Active Directory networks.",
      related: ["tcpip", "ldap", "service-enum", "nmap"],
      col: 2,
      row: 1
    },
    {
      id: "smb",
      name: "SMB",
      category: "network",
      groupLabel: "Networking",
      description:
        "Server Message Block protocol used for Windows file sharing and network resource access; investigated for share visibility in lab environments.",
      related: ["smb-enum", "rpc", "impacket", "windows"],
      col: 3,
      row: 1
    },
    {
      id: "ldap",
      name: "LDAP",
      category: "network",
      groupLabel: "Networking",
      description:
        "Lightweight Directory Access Protocol used to query directory services and inspect user and domain attributes in Windows environments.",
      related: ["ldap-enum", "ad-enum", "dns", "impacket"],
      col: 4,
      row: 1
    },
    {
      id: "rpc",
      name: "RPC",
      category: "network",
      groupLabel: "Networking",
      description:
        "Remote Procedure Call interface used across Windows services and leveraged during authorized Active Directory enumeration labs.",
      related: ["smb", "ad-enum", "impacket", "service-enum"],
      col: 5,
      row: 1
    },
    {
      id: "ports-protocols",
      name: "Ports and Protocols",
      category: "network",
      groupLabel: "Networking",
      description:
        "Mapping standard TCP/UDP port numbers to underlying network services as part of structured host reconnaissance.",
      related: ["tcpip", "service-enum", "network-recon", "nmap"],
      col: 1,
      row: 2
    },
    {
      id: "service-enum",
      name: "Service Enumeration",
      category: "network",
      groupLabel: "Networking",
      description:
        "Identifying active services, banners, and exposed interfaces on target hosts after initial port discovery in authorized labs.",
      related: ["ports-protocols", "network-recon", "nmap", "rpc"],
      col: 2,
      row: 2
    },
    {
      id: "network-recon",
      name: "Network Reconnaissance",
      category: "network",
      groupLabel: "Security Concepts",
      description:
        "Systematic host discovery, open-port identification, and service mapping performed in controlled training labs.",
      related: ["service-enum", "vuln-assessment", "nmap", "wireshark"],
      col: 3,
      row: 2
    },
    {
      id: "vuln-assessment",
      name: "Vulnerability Assessment",
      category: "network",
      groupLabel: "Security Concepts",
      description:
        "Evaluating exposed services, configurations, and potential weaknesses in authorized lab systems to support security hardening.",
      related: ["network-recon", "metasploit", "burp", "urlscan"],
      col: 4,
      row: 2
    },

    // SECURITY TOOLS
    {
      id: "nmap",
      name: "Nmap",
      category: "tools",
      groupLabel: "Security Tools",
      description:
        "Used in controlled labs for network scanning, open-port discovery, and service identification.",
      related: ["network-recon", "service-enum", "ports-protocols", "kali"],
      col: 1,
      row: 3
    },
    {
      id: "metasploit",
      name: "Metasploit",
      category: "tools",
      groupLabel: "Security Tools",
      description:
        "Penetration testing framework explored during structured offensive cybersecurity training in authorized lab environments.",
      related: ["vuln-assessment", "nmap", "kali", "linux"],
      col: 2,
      row: 3
    },
    {
      id: "impacket",
      name: "Impacket",
      category: "tools",
      groupLabel: "Security Tools",
      description:
        "Python collection of network protocol tools used in Active Directory enumeration labs over SMB, RPC, and Kerberos.",
      related: ["ad-enum", "smb-enum", "asrep", "ldap"],
      col: 3,
      row: 3
    },
    {
      id: "wireshark",
      name: "Wireshark",
      category: "tools",
      groupLabel: "Security Tools",
      description:
        "Network packet analyzer familiarized for inspecting protocol traffic, TCP/IP flows, and DNS/SMB exchanges.",
      related: ["tcpip", "network-recon", "dns", "kali"],
      col: 4,
      row: 3
    },
    {
      id: "burp",
      name: "Burp Suite",
      category: "tools",
      groupLabel: "Security Tools",
      description:
        "Web security testing proxy explored for HTTP request inspection and basic web vulnerability assessment concepts.",
      related: ["vuln-assessment", "urlscan", "kali"],
      col: 5,
      row: 3
    },
    {
      id: "hydra",
      name: "Hydra",
      category: "tools",
      groupLabel: "Security Tools",
      description:
        "Network logon auditing utility covered during offensive security training to understand authentication resilience in lab setups.",
      related: ["john", "service-enum", "kali"],
      col: 1,
      row: 4
    },
    {
      id: "john",
      name: "John the Ripper",
      category: "tools",
      groupLabel: "Security Tools",
      description:
        "Offline password auditing tool practiced alongside Kerberos assessment concepts such as AS-REP Roasting in controlled labs.",
      related: ["asrep", "hydra", "kali"],
      col: 2,
      row: 4
    },
    {
      id: "urlscan",
      name: "URLScan",
      category: "tools",
      groupLabel: "Security Tools",
      description:
        "Web analysis and reconnaissance tool used to inspect URL behavior, domain artifacts, and hosted web resources.",
      related: ["burp", "dns", "vuln-assessment"],
      col: 3,
      row: 4
    },

    // ACTIVE DIRECTORY
    {
      id: "ad-enum",
      name: "Active Directory Enumeration",
      category: "ad",
      groupLabel: "Active Directory",
      description:
        "Core focus area during OCSP training: investigating domain users, group structures, and exposed services in Windows Server labs.",
      related: ["ldap-enum", "smb-enum", "kerberos", "impacket", "windows"],
      col: 1,
      row: 5
    },
    {
      id: "ldap-enum",
      name: "LDAP Enumeration",
      category: "ad",
      groupLabel: "Active Directory",
      description:
        "Querying Active Directory objects and user attributes via LDAP utilities to map domain structure in authorized labs.",
      related: ["ldap", "ad-enum", "impacket", "windows"],
      col: 2,
      row: 5
    },
    {
      id: "smb-enum",
      name: "SMB Enumeration",
      category: "ad",
      groupLabel: "Active Directory",
      description:
        "Inspecting accessible SMB shares and permissions on Windows Server lab machines using SMB and RPC utilities.",
      related: ["smb", "rpc", "ad-enum", "impacket"],
      col: 3,
      row: 5
    },
    {
      id: "kerberos",
      name: "Kerberos",
      category: "ad",
      groupLabel: "Active Directory",
      description:
        "Windows domain authentication protocol studied during offensive security training, including ticket-based authentication weaknesses.",
      related: ["ad-enum", "asrep", "impacket", "windows"],
      col: 4,
      row: 5
    },
    {
      id: "asrep",
      name: "AS-REP Roasting",
      category: "ad",
      groupLabel: "Active Directory",
      description:
        "Kerberos security assessment technique practiced in controlled lab environments to identify accounts without pre-authentication.",
      related: ["kerberos", "ad-enum", "impacket", "john"],
      col: 5,
      row: 5
    },

    // OPERATING SYSTEMS
    {
      id: "kali",
      name: "Kali Linux",
      category: "os",
      groupLabel: "Operating Systems",
      description:
        "Primary offensive security operating system used during training and lab exercises with Nmap, Metasploit, and Impacket.",
      related: ["linux", "nmap", "metasploit", "burp", "wireshark"],
      col: 1,
      row: 6
    },
    {
      id: "linux",
      name: "Linux",
      category: "os",
      groupLabel: "Operating Systems",
      description:
        "Unix-like operating system environment used for command-line tooling, networking utilities, and lab operations.",
      related: ["kali", "windows", "tcpip"],
      col: 2,
      row: 6
    },
    {
      id: "windows",
      name: "Windows",
      category: "os",
      groupLabel: "Operating Systems",
      description:
        "Target and enterprise operating system environment studied in Windows Server Active Directory enumeration labs.",
      related: ["ad-enum", "smb", "kerberos", "ldap-enum"],
      col: 3,
      row: 6
    }
  ],

  training: [
    {
      id: "offenso",
      type: "Offensive Security Training",
      role: "Offensive Cyber Security Professional (OCSP) Trainee",
      organization: "Offenso",
      period: "August 2026 – December 2026",
      duration: "5 Months",
      mode: "Structured Authorized Lab Training",
      highlights: [
        "Completed structured training in ethical hacking, offensive cybersecurity, and penetration testing.",
        "Practiced network scanning, open-port discovery, and service enumeration using Nmap in authorized labs.",
        "Performed Active Directory enumeration using LDAP, SMB, RPC, and Impacket.",
        "Investigated domain users and SMB shares.",
        "Practiced Kerberos security assessment techniques, including AS-REP Roasting, in controlled lab environments."
      ]
    }
  ],

  internships: [
    {
      id: "corizo",
      role: "Cyber Security Intern",
      organization: "Corizo",
      period: "July – August 2025",
      mode: "Online Internship",
      highlights: [
        "Studied cybersecurity fundamentals, networking, system security, and basic vulnerability assessment."
      ]
    },
    {
      id: "metaloop",
      role: "Cyber Security Intern",
      organization: "Metaloop Global IT Services",
      period: "June 2025",
      mode: "Seven-day Online Internship",
      highlights: [
        "Covered cybersecurity fundamentals, ethical hacking, and network security concepts."
      ]
    }
  ],

  missions: [
    {
      id: "mission-001",
      code: "MISSION 001",
      title: "Windows Active Directory Enumeration",
      classification: "ACTIVE DIRECTORY // LAB",
      environment: "Windows Server lab",
      tools: ["Impacket", "rpcclient", "LDAP utilities", "SMB"],
      relatedSkills: ["ad-enum", "ldap-enum", "smb-enum", "impacket", "rpc", "windows"],
      summary:
        "Focused enumeration of domain users, LDAP directory attributes, and SMB network shares within an isolated Windows Server lab.",
      objectives: [
        "Enumerate domain users within the Windows Server lab environment.",
        "Investigate LDAP attributes exposed by the directory service.",
        "Explore accessible SMB shares and examine share visibility."
      ],
      methodology: [
        "Queried directory objects and domain user entries using LDAP utilities.",
        "Conducted RPC and SMB enumeration using rpcclient and Impacket tools.",
        "Documented exposed user attributes and share configurations strictly within the authorized lab setup."
      ],
      outcomes: [
        "Built practical familiarity with Windows Active Directory structure and enumeration workflows.",
        "Observed how LDAP, SMB, and RPC protocols expose directory and share details when misconfigured."
      ]
    },
    {
      id: "mission-002",
      code: "MISSION 002",
      title: "Network Reconnaissance Using Nmap",
      classification: "RECONNAISSANCE // LAB",
      environment: "Controlled lab",
      tools: ["Nmap", "TCP/IP", "Service Enumeration"],
      relatedSkills: ["nmap", "network-recon", "service-enum", "ports-protocols", "tcpip"],
      summary:
        "Structured host scanning, open-port discovery, and service identification conducted against targets in a controlled lab.",
      objectives: [
        "Perform network scanning across authorized lab targets.",
        "Identify open TCP/UDP ports on discovered hosts.",
        "Conduct service identification to map running network daemons."
      ],
      methodology: [
        "Executed Nmap host discovery and port scanning workflows in a controlled lab.",
        "Analyzed open-port states and performed service identification probes.",
        "Mapped identified ports and protocols for further security assessment context."
      ],
      outcomes: [
        "Strengthened foundational understanding of ports, protocols, and Nmap reconnaissance output.",
        "Practiced translating raw port scan findings into structured service inventories."
      ]
    },
    {
      id: "mission-003",
      code: "MISSION 003",
      title: "TryHackMe Cybersecurity Labs",
      classification: "CONTINUOUS PRACTICE // LABS",
      environment: "TryHackMe online lab platform",
      tools: ["Kali Linux", "Nmap", "Wireshark", "Burp Suite"],
      relatedSkills: ["kali", "linux", "nmap", "wireshark", "burp", "vuln-assessment"],
      summary:
        "Hands-on cybersecurity lab learning on TryHackMe to reinforce networking, reconnaissance, and practical security concepts.",
      objectives: [
        "Apply cybersecurity fundamentals in guided, hands-on lab environments.",
        "Practice Linux command-line workflows and core security tooling.",
        "Reinforce networking and vulnerability assessment concepts through interactive exercises."
      ],
      methodology: [
        "Worked through hands-on cybersecurity lab exercises on TryHackMe.",
        "Practiced using standard tools from Kali Linux within isolated training scenarios."
      ],
      outcomes: [
        "Ongoing practical exposure to cybersecurity workflows alongside structured academic and OCSP training."
      ],
      note:
        "Displayed strictly as hands-on cybersecurity lab learning — no room names, completion percentages, or unverified statistics are claimed."
    }
  ],

  education: {
    degree: "B.Tech in Computer Science",
    institution: "Adi Shankara Institute of Engineering Technology, Kalady",
    university: "APJ Abdul Kalam Technological University (KTU)",
    duration: "March 2023 – May 2026",
    cgpa: "6.39"
  },

  certifications: [
    {
      id: "infosys-net",
      title: "Network Fundamentals",
      issuer: "Infosys Springboard",
      status: "Completed",
      statusTone: "completed",
      details: "Foundational networking concepts covering protocols, addressing, and network communication."
    },
    {
      id: "ccna-prep",
      title: "CCNA 200-301",
      issuer: "Cisco (Preparation Track)",
      status: "Currently Preparing",
      statusTone: "in-progress",
      details: "Currently preparing for CCNA 200-301 certification; not yet completed."
    },
    {
      id: "thm-labs",
      title: "TryHackMe — Hands-on Cybersecurity Labs",
      issuer: "TryHackMe",
      status: "Ongoing Lab Learning",
      statusTone: "active",
      details: "Practical hands-on cybersecurity lab learning in controlled online environments."
    }
  ],

  achievements: [
    {
      id: "digital_explorer",
      title: "DIGITAL EXPLORER",
      description: "Navigated across at least 3 distinct portfolio sectors.",
      xp: 75,
      icon: "compass"
    },
    {
      id: "network_scout",
      title: "NETWORK SCOUT",
      description: "Inspected Network Security or Nmap nodes in the Skill Tree.",
      xp: 80,
      icon: "radar"
    },
    {
      id: "directory_investigator",
      title: "DIRECTORY INVESTIGATOR",
      description: "Investigated Active Directory, Kerberos, or AS-REP Roasting nodes.",
      xp: 90,
      icon: "shield"
    },
    {
      id: "terminal_operator",
      title: "TERMINAL OPERATOR",
      description: "Executed commands inside the hidden CYBER//OPS terminal.",
      xp: 85,
      icon: "terminal"
    },
    {
      id: "mission_archivist",
      title: "MISSION ARCHIVIST",
      description: "Expanded and reviewed all 3 Mission Archive dossiers.",
      xp: 110,
      icon: "folder"
    },
    {
      id: "easter_egg_hunter",
      title: "SHADOW DISCOVERY",
      description: "Uncovered a hidden CYBER//OPS Easter egg interaction.",
      xp: 100,
      icon: "spark"
    },
    {
      id: "full_spectrum",
      title: "FULL SPECTRUM RECON",
      description: "Explored all 6 portfolio sectors and completed full site recon.",
      xp: 150,
      icon: "award"
    }
  ]
};
