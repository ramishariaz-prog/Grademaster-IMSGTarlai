import { db } from "../db";
import { schools, teachers, classes, students, dataMigrations } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface SeedDefinition {
  version: string;
  description: string;
  run: () => Promise<void>;
}

export const seeds: SeedDefinition[] = [
  {
    version: "001_initial_teachers",
    description: "Add initial teacher: Miss. Shazia Faisal",
    run: async () => {
      const [school] = await db
        .insert(schools)
        .values({ name: "Default School" })
        .onConflictDoNothing()
        .returning();

      if (!school) {
        const [existingSchool] = await db
          .select()
          .from(schools)
          .where(eq(schools.name, "Default School"));
        
        if (existingSchool) {
          await db
            .insert(teachers)
            .values({
              name: "Miss. Shazia Faisal",
              schoolId: existingSchool.id,
            })
            .onConflictDoNothing();
        }
      } else {
        await db
          .insert(teachers)
          .values({
            name: "Miss. Shazia Faisal",
            schoolId: school.id,
          })
          .onConflictDoNothing();
      }

      console.log("✓ Added teacher: Miss. Shazia Faisal");
    },
  },
  {
    version: "002_add_students_and_classes",
    description: "Add classes and students for Miss. Shazia Faisal",
    run: async () => {
      const [school] = await db
        .select()
        .from(schools)
        .where(eq(schools.name, "Default School"));

      if (!school) {
        throw new Error("Default School not found. Run seed 001 first.");
      }

      // Create classes
      const [class8A] = await db
        .insert(classes)
        .values({ grade: "VIII", name: "A", schoolId: school.id })
        .onConflictDoNothing()
        .returning();

      const [class3A] = await db
        .insert(classes)
        .values({ grade: "III", name: "A", schoolId: school.id })
        .onConflictDoNothing()
        .returning();

      const [class6B] = await db
        .insert(classes)
        .values({ grade: "VI", name: "B", schoolId: school.id })
        .onConflictDoNothing()
        .returning();

      const [class11] = await db
        .insert(classes)
        .values({ grade: "XI", name: null, schoolId: school.id })
        .onConflictDoNothing()
        .returning();

      // Get class IDs (handle if already exists)
      let classIds = { 
        class8A: class8A || undefined, 
        class3A: class3A || undefined, 
        class6B: class6B || undefined, 
        class11: class11 || undefined 
      };
      
      if (!class8A || !class3A || !class6B || !class11) {
        const existingClasses = await db.select().from(classes).where(eq(classes.schoolId, school.id));
        if (!class8A) classIds.class8A = existingClasses.find(c => c.grade === "VIII" && c.name === "A");
        if (!class3A) classIds.class3A = existingClasses.find(c => c.grade === "III" && c.name === "A");
        if (!class6B) classIds.class6B = existingClasses.find(c => c.grade === "VI" && c.name === "B");
        if (!class11) classIds.class11 = existingClasses.find(c => c.grade === "XI" && c.name === null);
      }

      // Class VIII-A students
      const class8AStudents = [
        { rollNumber: "7281", name: "Tayyaba Irfan" }, { rollNumber: "6782", name: "Maida" }, { rollNumber: "6711", name: "Malaika Salman" },
        { rollNumber: "6894", name: "Laiba Maratib" }, { rollNumber: "7073", name: "Shanza Naveed" }, { rollNumber: "7458", name: "Aysha Bibi" },
        { rollNumber: "7308", name: "Mariam Wajid" }, { rollNumber: "6723", name: "Mehwish" }, { rollNumber: "6925", name: "Hooria" },
        { rollNumber: "7370", name: "Iqra" }, { rollNumber: "7494", name: "Eshal" }, { rollNumber: "7409", name: "Hajra Batool" },
        { rollNumber: "6966", name: "Irum Tariq" }, { rollNumber: "7116", name: "Fiza Bibi" }, { rollNumber: "6882", name: "Mariam" },
        { rollNumber: "6881", name: "Memoona" }, { rollNumber: "7116-2", name: "Fozia Bibi" }, { rollNumber: "7820", name: "Sapna" },
        { rollNumber: "266", name: "Mariam Amjad" }, { rollNumber: "6888", name: "Bisma" }, { rollNumber: "6707", name: "Haleema Noor" },
        { rollNumber: "7774", name: "Noor-ul-Eman" }, { rollNumber: "7584", name: "Arosha Waqas" }, { rollNumber: "7118", name: "Nayyah Khan" },
        { rollNumber: "7771", name: "Minahil Naseer" }, { rollNumber: "7658", name: "Noorr Fatima" }, { rollNumber: "6877", name: "Madiha Sadique" },
        { rollNumber: "7466", name: "Smawia Faisal" }, { rollNumber: "7979", name: "Zunaira Ashraf" }, { rollNumber: "7978", name: "Arosha Arif" },
        { rollNumber: "7993", name: "Faiza Islam" }, { rollNumber: "172", name: "Madiha Naz" }, { rollNumber: "126", name: "Muniba Naz" },
        { rollNumber: "125", name: "Mariam Bibi" }, { rollNumber: "127", name: "Mehar Fatima" }, { rollNumber: "133", name: "Sana Shehzadi" },
        { rollNumber: "131", name: "Shagfata" }, { rollNumber: "135", name: "Fiza Awais" }, { rollNumber: "162", name: "Um-E-Ammara" },
        { rollNumber: "228", name: "Abeeha Sahir" }, { rollNumber: "227", name: "Fiza Noor" }, { rollNumber: "258", name: "Nabeela" },
        { rollNumber: "265", name: "Sohana" }, { rollNumber: "274", name: "Malaika Bibi" }, { rollNumber: "2897", name: "Abeeha Amreen" },
        { rollNumber: "346", name: "Aysha Arooj" }, { rollNumber: "345", name: "Saman" }, { rollNumber: "343", name: "Sehrish Bibi" },
        { rollNumber: "358", name: "Nimra Ashraf" }, { rollNumber: "357", name: "Tahira Rasool" }, { rollNumber: "371", name: "Komal Fayyaz" },
        { rollNumber: "369", name: "Nayyab Fayyaz" }, { rollNumber: "391", name: "Shanza" }
      ];

      // Class III-A students
      const class3AStudents = [
        { rollNumber: "7819", name: "Hijab Mustafa" }, { rollNumber: "7602", name: "Hajra Bibi" }, { rollNumber: "7836", name: "Anoosha Khan" },
        { rollNumber: "7837", name: "Fizza Noor Kayani" }, { rollNumber: "7846", name: "Nimra Bibi" }, { rollNumber: "7856", name: "Esha Aman" },
        { rollNumber: "7867", name: "Maheen Zahra" }, { rollNumber: "8164", name: "Kashaf Zahra" }, { rollNumber: "7841", name: "Aleeha Fatima" },
        { rollNumber: "7895", name: "Anum Abbasi" }, { rollNumber: "7854", name: "Anaya Asghar" }, { rollNumber: "7876", name: "Maheen Abbasi" },
        { rollNumber: "7756", name: "Dua Akbar" }, { rollNumber: "7987", name: "Ume-Aiman Zahra" }, { rollNumber: "7986", name: "Momima Kashif" },
        { rollNumber: "8059", name: "Rehmat Bibi" }, { rollNumber: "8274", name: "Noor Fatima" }, { rollNumber: "8289", name: "Hajra Arshad" },
        { rollNumber: "8181", name: "Hamna Abid" }, { rollNumber: "8063", name: "Alishba Bibi" }, { rollNumber: "8286", name: "Bisma Bibi" },
        { rollNumber: "8058", name: "Faiza" }, { rollNumber: "7902", name: "Maryam Noor" }, { rollNumber: "8350", name: "Mansha" },
        { rollNumber: "8352", name: "Shanza Gul" }, { rollNumber: "8172", name: "Mahnoor Fatima" }, { rollNumber: "8096", name: "Maryam Khan" },
        { rollNumber: "8056", name: "Uswa Shehzadi" }, { rollNumber: "7861", name: "Abeeratul Zahra" }, { rollNumber: "8285", name: "Amna Eman" },
        { rollNumber: "7910", name: "Eman Zahra" }, { rollNumber: "8283", name: "Esha Bibi" }, { rollNumber: "8475", name: "Rehma Binte Tahir" },
        { rollNumber: "8477", name: "Pakeeza Noor" }, { rollNumber: "8478", name: "Anam Sajid" }, { rollNumber: "8513", name: "Abeha Noor" },
        { rollNumber: "8539", name: "Yusra Habib" }, { rollNumber: "8550", name: "Emaan Fatima" }, { rollNumber: "8255", name: "Anum Bibi" },
        { rollNumber: "8551", name: "Ayesha Zahid" }, { rollNumber: "8583", name: "Malaika Bibi" }, { rollNumber: "8261", name: "Mehtab" },
        { rollNumber: "8629", name: "Mahreen" }
      ];

      // Class VI-B students
      const class6BStudents = [
        { rollNumber: "8192", name: "Ayesha Niaz" }, { rollNumber: "7571", name: "Neha Waris" }, { rollNumber: "7926", name: "Kiran Imdad" },
        { rollNumber: "6557", name: "Mahnoor Nazir" }, { rollNumber: "221", name: "Eman Yasir" }, { rollNumber: "7464", name: "Anum Bibi" },
        { rollNumber: "7157", name: "Mona Liza" }, { rollNumber: "7632", name: "Mishbah Shahid" }, { rollNumber: "7175", name: "Mehreen" },
        { rollNumber: "7726", name: "Hijab Zahid" }, { rollNumber: "7361", name: "Marwa Nazar" }, { rollNumber: "7923", name: "Maira" },
        { rollNumber: "7953", name: "Aneesa Bibi" }, { rollNumber: "7317", name: "Mehwish Nasir" }, { rollNumber: "7934", name: "Zainab" },
        { rollNumber: "7727", name: "Haleema Sadia" }, { rollNumber: "7420", name: "Hadia Khalid" }, { rollNumber: "7998", name: "Hafsa Asif" },
        { rollNumber: "7936", name: "Arfa" }, { rollNumber: "7614", name: "Arooj Fatima" }, { rollNumber: "7557", name: "Eman Fatima" },
        { rollNumber: "7855", name: "Meerab Waqar" }, { rollNumber: "7641", name: "Umme-e-Anfal" }, { rollNumber: "7609", name: "Asma Noor" },
        { rollNumber: "7360", name: "Hadia Malik" }, { rollNumber: "7749", name: "Kaneez Zahra" }, { rollNumber: "7558", name: "Falak Naz" },
        { rollNumber: "7935", name: "Maryam Eman" }, { rollNumber: "7946", name: "Iqra" }, { rollNumber: "7941", name: "Manahil Ashraf" },
        { rollNumber: "7154", name: "Ayesha Muzzafar" }, { rollNumber: "7375", name: "Umaima Abbas" }, { rollNumber: "6983", name: "Maham Basharat" },
        { rollNumber: "7369", name: "Sidra Bibi" }, { rollNumber: "8079", name: "Sadia Rashid" }, { rollNumber: "8077", name: "Muskan Faisal" },
        { rollNumber: "8081", name: "Mehrah" }, { rollNumber: "8123", name: "Hadia Wasif" }, { rollNumber: "8180", name: "Malaika Suleman" },
        { rollNumber: "7669", name: "Umme-e-Farwa" }, { rollNumber: "7233", name: "Safa Nazar" }, { rollNumber: "7955", name: "Amima Tariq" },
        { rollNumber: "8220", name: "Noor Fatima" }, { rollNumber: "7386", name: "Ayesha Bibi" }, { rollNumber: "7795", name: "Gulzar Fatima" },
        { rollNumber: "7746", name: "Syeda Hareem Fatima" }, { rollNumber: "7942", name: "Rida Fatima" }, { rollNumber: "7763", name: "Zukhraf Awan" },
        { rollNumber: "7149", name: "Shiza Eman" }, { rollNumber: "7578", name: "Zara Saeed" }, { rollNumber: "7616", name: "Amna Noreen" },
        { rollNumber: "7453", name: "Sundas Fatima" }, { rollNumber: "8102", name: "Momina Mustajab" }
      ];

      // Class XI students
      const class11Students = [
        { rollNumber: "546", name: "Nida Bano" }, { rollNumber: "547", name: "Eman Khan" }, { rollNumber: "548", name: "Alina" },
        { rollNumber: "549", name: "Rehana Maqsood" }, { rollNumber: "550", name: "Kashmala" }, { rollNumber: "551", name: "Um-e-Rubab Malik" },
        { rollNumber: "552", name: "Fiza Naz" }, { rollNumber: "553", name: "Ghanwa Mudassar" }, { rollNumber: "554", name: "Eman Fatima" },
        { rollNumber: "555", name: "Munaza Bibi" }, { rollNumber: "556", name: "Sonia Bibi" }, { rollNumber: "557", name: "Haleema Bibi" },
        { rollNumber: "558", name: "Laraib Ijaz" }, { rollNumber: "559", name: "Laiba Wazakat" }, { rollNumber: "560", name: "Kaneez Ayesha" },
        { rollNumber: "561", name: "Alishba Ghafoor" }, { rollNumber: "562", name: "Sawera Imtiaz" }, { rollNumber: "563", name: "Zainab Hayat" },
        { rollNumber: "565", name: "Aishba Bibi" }
      ];

      // Insert students
      if (classIds.class8A) {
        await db.insert(students).values(
          class8AStudents.map(s => ({ ...s, classId: classIds.class8A.id }))
        ).onConflictDoNothing();
        console.log(`✓ Added ${class8AStudents.length} students to Class VIII-A`);
      }

      if (classIds.class3A) {
        await db.insert(students).values(
          class3AStudents.map(s => ({ ...s, classId: classIds.class3A.id }))
        ).onConflictDoNothing();
        console.log(`✓ Added ${class3AStudents.length} students to Class III-A`);
      }

      if (classIds.class6B) {
        await db.insert(students).values(
          class6BStudents.map(s => ({ ...s, classId: classIds.class6B.id }))
        ).onConflictDoNothing();
        console.log(`✓ Added ${class6BStudents.length} students to Class VI-B`);
      }

      if (classIds.class11) {
        await db.insert(students).values(
          class11Students.map(s => ({ ...s, classId: classIds.class11.id }))
        ).onConflictDoNothing();
        console.log(`✓ Added ${class11Students.length} students to Class XI`);
      }

      console.log("✓ Successfully added all classes and students");
    },
  },
];

export async function runSeeds() {
  console.log("Starting seed process...\n");

  for (const seed of seeds) {
    const [existing] = await db
      .select()
      .from(dataMigrations)
      .where(eq(dataMigrations.version, seed.version));

    if (existing) {
      console.log(`⊘ Skipping ${seed.version}: ${seed.description} (already applied)`);
      continue;
    }

    console.log(`→ Running ${seed.version}: ${seed.description}`);
    await seed.run();

    await db.insert(dataMigrations).values({
      version: seed.version,
    });

    console.log(`✓ Completed ${seed.version}\n`);
  }

  console.log("Seed process completed successfully!");
}
