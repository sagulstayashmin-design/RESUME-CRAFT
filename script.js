// script.js

let photoBase64 = "";

// read photo as base64 for embedding in preview and PDF
document.getElementById("photo").addEventListener("change", function(e) {
  const file = e.target.files[0];
  if (!file) {
    photoBase64 = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = function(evt) {
    photoBase64 = evt.target.result;
  };
  reader.readAsDataURL(file);
});

function generateResume() {
  const name = document.getElementById("name").value.trim();
  const title = document.getElementById("title").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();
  const website = document.getElementById("website").value.trim();

  const education = document.getElementById("education").value.trim();
  const skills = document.getElementById("skills").value.trim();
  const languages = document.getElementById("languages").value.trim();

  const profile = document.getElementById("profile").value.trim();
  const experience = document.getElementById("experience").value.trim();

 if (!name || !email || !phone) {
    alert("Please fill at least name, email and phone.");
    return;
  }

  // transform inputs
  const educationHtml = education
    ? "<ul>" + education.split(/\n+/).map(e => `<li>${escapeHtml(e)}</li>`).join("") + "</ul>"
    : "<p>No education provided</p>";

  const skillsHtml = skills
    ? "<ul class='skills-list'>" + skills.split(",").map(s => `<li>• ${escapeHtml(s.trim())}</li>`).join("") + "</ul>"
    : "<p>No skills provided</p>";

  const languagesHtml = languages
    ? "<p>" + escapeHtml(languages.split(",").map(l => l.trim()).join(", ")) + "</p>"
    : "<p>Not specified</p>";

  // experience: allow multiple entries separated by double newlines or single lines
  const experienceHtml = experience
    ? experience.split(/\n{2,}/).map(block => {
        // first line treated as meta if contains "—" or "-"
        const lines = block.split("\n");
        const meta = escapeHtml(lines[0] || "");
        const desc = lines.slice(1).map(l => `<p>${escapeHtml(l)}</p>`).join("");
        return `<div class="experience-item"><div class="meta">${meta}</div>${desc}</div>`;
      }).join("")
    : "<p>No experience provided</p>";

  const photoImg = photoBase64 ? `<div class="photo"><img src="${photoBase64}" alt="Photo"></div>` : `<div class="photo"><img src="" alt="" style="display:none"></div>`;

  // build resume HTML (two-column)
  const resumeHTML = `
    <div class="resume-inner">
      <aside class="sidebar">
        ${photoImg}
        <h3>Contact</h3>
        <p>${escapeHtml(email)}</p>
        <p>${escapeHtml(phone)}</p>
        <p>${escapeHtml(address)}</p>
        <p>${escapeHtml(website)}</p>

        <h3>Education</h3>
        ${educationHtml}

        <h3>Skills</h3>
        ${skillsHtml}

        <h3>Languages</h3>
        ${languagesHtml}
      </aside>

      <section class="main">
        <div class="name-block">
          <div>
            <h2>${escapeHtml(name)}</h2>
            <div class="title">${escapeHtml(title)}</div>
          </div>
        </div>

        <div class="section">
          <h3>Profile</h3>
          <p>${escapeHtml(profile || "No summary provided")}</p>
        </div>

        <div class="section">
          <h3>Work Experience</h3>
          ${experienceHtml}
        </div>

       
      </section>
    </div>
  `;

  document.getElementById("resumeOutput").innerHTML = resumeHTML;
}

/* Download PDF using html2pdf */
function downloadPDF() {
  const resume = document.getElementById("resumeOutput");
  if (!resume.innerHTML.trim()) {
    alert("Please generate your resume first!");
    return;
  }

  const opt = {
    margin: 0.5,
    filename: 'Resume.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, allowTaint: false },
    jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
  };

  // Ensure images/data URLs are allowed to be embedded
  html2pdf().set(opt).from(resume).save();
}

/* Print resume in a new window (more reliable for some printers) */
function printResume() {
  const resumeHTML = document.getElementById("resumeOutput").innerHTML;
  if (!resumeHTML.trim()) {
    alert("Please generate your resume first!");
    return;
  }

  const printWindow = window.open('', '_blank', 'toolbar=0,location=0,menubar=0');
  printWindow.document.write(`
    <html>
      <head>
        <title>Print Resume</title>
        <style>
          body { font-family: 'Segoe UI', sans-serif; margin: 20mm; color: #111; }
          .resume-inner { display:flex; gap:26px; align-items:flex-start; }
          .sidebar { width: 30%; background: #1f2a44; color: #fff; padding: 18px; border-radius: 6px; }
          .sidebar .photo img { width:110px; height:110px; object-fit:cover; border-radius:50%; border:3px solid rgba(255,255,255,0.12); display:block; margin:0 auto 10px; }
          .main { width: 70%; padding-left: 6px; box-sizing: border-box; color:#111; }
          .name-block h2 { margin:0; font-size:26px; }
          h3 { margin: 12px 0 6px; }
          ul { margin: 6px 0 12px 18px; }
        </style>
      </head>
      <body>
        ${resumeHTML}
        <script>
          setTimeout(() => { window.print(); }, 300);
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

/* utility: escape HTML to avoid injection */
function escapeHtml(text) {
  return (text + '')
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
