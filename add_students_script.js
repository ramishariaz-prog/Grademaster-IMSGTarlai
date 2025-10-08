const students = [
  { admissionRegisterNo: "6955", serialNo: "1", name: "Arfa", dateOfAdmission: "23-04-2024", fatherName: "Hafiz Muhammad Umar", dateOfBirth: "26-09-2018", telephoneNumber: "923003842986", rollNumber: "1" },
  { admissionRegisterNo: "6953", serialNo: "2", name: "M.Rohan Kashif", dateOfAdmission: "23-04-2024", fatherName: "Kashif Saeed", dateOfBirth: "16-01-2019", telephoneNumber: "923250303316", rollNumber: "2" },
  { admissionRegisterNo: "6950", serialNo: "3", name: "Abiha Kashif", dateOfAdmission: "23-04-2024", fatherName: "Kashif Saeed", dateOfBirth: "16-01-2020", telephoneNumber: "923250303316", rollNumber: "3" },
  { admissionRegisterNo: "7003", serialNo: "4", name: "Fabiha Naveed", dateOfAdmission: "17-05-2024", fatherName: "Naveed Akhtar", dateOfBirth: "09-07-2019", telephoneNumber: "0348522406 / 03015437080", rollNumber: "4" },
  { admissionRegisterNo: "6973", serialNo: "5", name: "Muhammad Raza", dateOfAdmission: "23-04-2024", fatherName: "Irfan Ali", dateOfBirth: "27-07-2019", telephoneNumber: "3045592161", rollNumber: "5" },
  { admissionRegisterNo: "6969", serialNo: "6", name: "Ahtesham Basit", dateOfAdmission: "23-04-2024", fatherName: "Muhmmad Basit", dateOfBirth: "16-01-2019", telephoneNumber: "3015141137", rollNumber: "6" },
  { admissionRegisterNo: "6966", serialNo: "7", name: "Safa Rehman", dateOfAdmission: "23-04-2024", fatherName: "Shams-ur-Rehman", dateOfBirth: "02-06-2019", telephoneNumber: "3336668889", rollNumber: "7" },
  { admissionRegisterNo: "6965", serialNo: "8", name: "Ahmed", dateOfAdmission: "23-04-2024", fatherName: "Khurram Shezad", dateOfBirth: "04-03-2019", telephoneNumber: "3315679357", rollNumber: "8" },
  { admissionRegisterNo: "6783", serialNo: "9", name: "Muhammad Arshman", dateOfAdmission: "18-05-2023", fatherName: "M.Naisar", dateOfBirth: "12-01-2019", telephoneNumber: "03105048747 / 03110495004", rollNumber: "9" },
  { admissionRegisterNo: "6958", serialNo: "10", name: "Muhammad Shahmeer", dateOfAdmission: "23-04-2024", fatherName: "Safeer Ahmed", dateOfBirth: "10-04-2019", telephoneNumber: "3135278029", rollNumber: "10" },
  { admissionRegisterNo: "6982", serialNo: "11", name: "Lubaba Mahboob", dateOfAdmission: "29-04-2024", fatherName: "Mahboob Zada", dateOfBirth: "15-12-2019", telephoneNumber: "0315375116 / 03462935025", rollNumber: "11" },
  { admissionRegisterNo: "6963", serialNo: "12", name: "Bushra Jan", dateOfAdmission: "26-04-2024", fatherName: "Muhammad Jan", dateOfBirth: "18-12-2019", telephoneNumber: "03445191132 / 03111511134", rollNumber: "12" },
  { admissionRegisterNo: "6957", serialNo: "13", name: "Sadia Tahir", dateOfAdmission: "23-04-2024", fatherName: "Tahir Mehmood", dateOfBirth: "09-12-2018", telephoneNumber: "3124031287", rollNumber: "13" },
  { admissionRegisterNo: "6949", serialNo: "14", name: "Safa Sheikh", dateOfAdmission: "03-05-2024", fatherName: "M.Shuaib Sheikh", dateOfBirth: "29-04-2019", telephoneNumber: "0340891135 / 03467798509", rollNumber: "14" },
  { admissionRegisterNo: "6951", serialNo: "15", name: "Alizy Shahbaz", dateOfAdmission: "03-05-2024", fatherName: "Shabaz Masih", dateOfBirth: "08-01-2020", telephoneNumber: "0317501918 / 03085770337", rollNumber: "15" },
  { admissionRegisterNo: "6948", serialNo: "16", name: "Safa Noor", dateOfAdmission: "26-04-2024", fatherName: "Zahid Mehmood", dateOfBirth: "20-04-2019", telephoneNumber: "303533319", rollNumber: "16" },
  { admissionRegisterNo: "6995", serialNo: "17", name: "Muhammad Anas", dateOfAdmission: "07-05-2024", fatherName: "Abdul Hameed Farooqi", dateOfBirth: "07-12-2018", telephoneNumber: "31158305", rollNumber: "17" },
  { admissionRegisterNo: "7002", serialNo: "18", name: "Muhammad Hanzala", dateOfAdmission: "17-05-2024", fatherName: "Ahtishamul Haq", dateOfBirth: "28-11-2018", telephoneNumber: "032476018 / 0312509409", rollNumber: "18" },
  { admissionRegisterNo: "7012", serialNo: "19", name: "Haya Fatima", dateOfAdmission: "07-06-2024", fatherName: "Syes Asif Hussain Kazmi", dateOfBirth: "22-07-2018", telephoneNumber: "313506190", rollNumber: "19" },
  { admissionRegisterNo: "7020", serialNo: "20", name: "Muhammad Mubashir", dateOfAdmission: "12-08-2024", fatherName: "Arbab Hussain", dateOfBirth: "02-01-2020", telephoneNumber: "032476018 / 0312509409", rollNumber: "20" },
  { admissionRegisterNo: "7017", serialNo: "21", name: "Maimoona Bibi", dateOfAdmission: "13-08-2024", fatherName: "Obaid Ullah Khan", dateOfBirth: "03-12-2019", telephoneNumber: "N/A", rollNumber: "21" },
  { admissionRegisterNo: "7018", serialNo: "22", name: "Hussain Ali", dateOfAdmission: "13-08-2024", fatherName: "M.Tariq", dateOfBirth: "05-12-2020", telephoneNumber: "N/A", rollNumber: "22" },
  { admissionRegisterNo: "7016", serialNo: "23", name: "Sahil Khan", dateOfAdmission: "13-08-2024", fatherName: "Hazrat Ali Bacha", dateOfBirth: "09-10-2020", telephoneNumber: "N/A", rollNumber: "23" },
  { admissionRegisterNo: "7019", serialNo: "24", name: "Muhammad Arbab Khan", dateOfAdmission: "15-08-2024", fatherName: "Abdul Wahab Khan", dateOfBirth: "31-10-2019", telephoneNumber: "N/A", rollNumber: "24" },
  { admissionRegisterNo: "7008", serialNo: "25", name: "Aqsa Naeem", dateOfAdmission: "27-05-2024", fatherName: "M.Najam", dateOfBirth: "01-06-2017", telephoneNumber: "N/A", rollNumber: "25" },
  { admissionRegisterNo: "7029", serialNo: "26", name: "Kashf Noor", dateOfAdmission: "23-09-2024", fatherName: "Ishtiaq Ahmed", dateOfBirth: "21-08-2018", telephoneNumber: "N/A", rollNumber: "26" },
  { admissionRegisterNo: "6999", serialNo: "27", name: "Muhammad Rayyan", dateOfAdmission: "N/A", fatherName: "Tehseenullah", dateOfBirth: "12-12-2019", telephoneNumber: "N/A", rollNumber: "27" },
  { admissionRegisterNo: "7134", serialNo: "28", name: "Sardar M.Mustafa Khan", dateOfAdmission: "22-04-2025", fatherName: "Sardar M.Ghaffar", dateOfBirth: "14-02-2020", telephoneNumber: "N/A", rollNumber: "28" },
  { admissionRegisterNo: "7138", serialNo: "29", name: "Muhammad Shafay", dateOfAdmission: "30-04-2025", fatherName: "Arslan Hamid", dateOfBirth: "18-01-2019", telephoneNumber: "N/A", rollNumber: "29" },
  { admissionRegisterNo: "7148", serialNo: "30", name: "Saim Ali", dateOfAdmission: "06-05-2025", fatherName: "Muhammad Ismail", dateOfBirth: "01-01-2020", telephoneNumber: "N/A", rollNumber: "30" },
  { admissionRegisterNo: "7142", serialNo: "31", name: "Raja Muhammad Subhan", dateOfAdmission: "06-05-2025", fatherName: "Raja Amir Khan", dateOfBirth: "14-08-2017", telephoneNumber: "N/A", rollNumber: "31" },
  { admissionRegisterNo: "7162", serialNo: "32", name: "Syed Burhan Naqvi", dateOfAdmission: "11-08-2025", fatherName: "Syed Farhan Hussain Shah", dateOfBirth: "02-08-2019", telephoneNumber: "N/A", rollNumber: "32" },
  { admissionRegisterNo: "7168", serialNo: "33", name: "Muhammad Azan", dateOfAdmission: "08-09-2025", fatherName: "Muhammad Imran", dateOfBirth: "13-06-2019", telephoneNumber: "N/A", rollNumber: "33" }
];

const data = {
  name: "A",
  grade: "I",
  schoolId: "f439a67e-8aa1-497d-9b98-adce35cce92d",
  students: students
};

fetch('http://localhost:5000/api/classes/with-students', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(data)
})
.then(response => response.json())
.then(data => {
  console.log('Success:', data);
})
.catch((error) => {
  console.error('Error:', error);
});
