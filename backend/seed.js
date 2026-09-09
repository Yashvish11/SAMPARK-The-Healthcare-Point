const dotenv = require('dotenv');
const { connectMongo, disconnectMongo } = require('./config/database');

dotenv.config();

const Hospital = require('./models/Hospital');
const Doctor = require('./models/Doctor');

function hours(open = '09:00', close = '18:00', closed = false) {
  return { open, close, closed };
}

async function main() {
  await connectMongo({ allowMemory: false });

  const hospitalCount = await Hospital.countDocuments();
  const doctorCount = await Doctor.countDocuments();

  if (hospitalCount > 0 || doctorCount > 0) {
    console.log(`Seed skipped: hospitals=${hospitalCount}, doctors=${doctorCount} (database not empty).`);
    await disconnectMongo();
    return;
  }

  const baseHospitals = [
    {
      name: 'Sampark City Care Hospital',
      category: 'general',
      address: {
        street: 'MG Road',
        city: 'Pune',
        state: 'MH',
        zipCode: '411001',
        fullAddress: 'MG Road, Pune, MH 411001'
      },
      location: { latitude: 18.5204, longitude: 73.8567 },
      phone: '+91 98765 43210',
      email: 'citycare@sampark.local',
      description: 'Multi-specialty hospital with 24x7 emergency.',
      facilities: ['Emergency', 'ICU', 'Laboratory', 'Pharmacy', 'Radiology'],
      operatingHours: {
        monday: hours(),
        tuesday: hours(),
        wednesday: hours(),
        thursday: hours(),
        friday: hours(),
        saturday: hours('10:00', '16:00'),
        sunday: hours('', '', true)
      },
      rating: 4.4,
      totalReviews: 128,
      isEmergencyAvailable: true
    },
    {
      name: 'Sampark Heart & Neuro Clinic',
      category: 'cardiology',
      address: {
        street: 'FC Road',
        city: 'Pune',
        state: 'MH',
        zipCode: '411004',
        fullAddress: 'FC Road, Pune, MH 411004'
      },
      location: { latitude: 18.5149, longitude: 73.8413 },
      phone: '+91 91234 56789',
      email: 'heartneuro@sampark.local',
      description: 'Cardiology + neurology OPD with modern diagnostics.',
      facilities: ['ECG', 'Echo', 'Stress Test', 'Neurology OPD'],
      operatingHours: {
        monday: hours('10:00', '19:00'),
        tuesday: hours('10:00', '19:00'),
        wednesday: hours('10:00', '19:00'),
        thursday: hours('10:00', '19:00'),
        friday: hours('10:00', '19:00'),
        saturday: hours('10:00', '15:00'),
        sunday: hours('', '', true)
      },
      rating: 4.2,
      totalReviews: 76,
      isEmergencyAvailable: false
    },
    {
      name: 'Sampark Kids Clinic',
      category: 'pediatric',
      address: {
        street: 'Baner Road',
        city: 'Pune',
        state: 'MH',
        zipCode: '411045',
        fullAddress: 'Baner Road, Pune, MH 411045'
      },
      location: { latitude: 18.5590, longitude: 73.7868 },
      phone: '+91 90000 11122',
      email: 'kids@sampark.local',
      description: 'Pediatric OPD, vaccinations and child wellness.',
      facilities: ['Vaccination', 'Pediatric OPD', 'Nebulization'],
      operatingHours: {
        monday: hours('09:30', '17:30'),
        tuesday: hours('09:30', '17:30'),
        wednesday: hours('09:30', '17:30'),
        thursday: hours('09:30', '17:30'),
        friday: hours('09:30', '17:30'),
        saturday: hours('10:00', '14:00'),
        sunday: hours('', '', true)
      },
      rating: 4.6,
      totalReviews: 94,
      isEmergencyAvailable: false
    }
  ];

  const hospitals = await Hospital.insertMany(baseHospitals);
  const [h1, h2, h3] = hospitals;

  const doctors = await Doctor.insertMany([
    {
      name: 'Aarav Sharma',
      specialization: 'General Physician',
      qualification: 'MBBS',
      experience: 7,
      hospital: h1._id,
      email: 'aarav.sharma@sampark.local',
      phone: '+91 81111 22233',
      consultationFee: 400,
      rating: 4.5,
      totalReviews: 52,
      isAvailableForOnlineConsultation: true
    },
    {
      name: 'Drishti Kulkarni',
      specialization: 'Orthopedic',
      qualification: 'MBBS, MS (Ortho)',
      experience: 9,
      hospital: h1._id,
      email: 'drishti.k@sampark.local',
      phone: '+91 82222 33344',
      consultationFee: 600,
      rating: 4.3,
      totalReviews: 39,
      isAvailableForOnlineConsultation: false
    },
    {
      name: 'Kabir Mehta',
      specialization: 'Cardiologist',
      qualification: 'MBBS, MD, DM (Cardiology)',
      experience: 11,
      hospital: h2._id,
      email: 'kabir.mehta@sampark.local',
      phone: '+91 83333 44455',
      consultationFee: 900,
      rating: 4.4,
      totalReviews: 41,
      isAvailableForOnlineConsultation: true
    },
    {
      name: 'Ananya Iyer',
      specialization: 'Neurologist',
      qualification: 'MBBS, MD, DM (Neurology)',
      experience: 10,
      hospital: h2._id,
      email: 'ananya.iyer@sampark.local',
      phone: '+91 84444 55566',
      consultationFee: 1000,
      rating: 4.2,
      totalReviews: 28,
      isAvailableForOnlineConsultation: true
    },
    {
      name: 'Meera Joshi',
      specialization: 'Pediatrician',
      qualification: 'MBBS, DCH',
      experience: 8,
      hospital: h3._id,
      email: 'meera.joshi@sampark.local',
      phone: '+91 85555 66677',
      consultationFee: 500,
      rating: 4.7,
      totalReviews: 57,
      isAvailableForOnlineConsultation: true
    }
  ]);

  const byHospital = doctors.reduce((acc, d) => {
    const key = String(d.hospital);
    acc[key] = acc[key] || [];
    acc[key].push(d._id);
    return acc;
  }, {});

  for (const h of hospitals) {
    const ids = byHospital[String(h._id)] || [];
    await Hospital.findByIdAndUpdate(h._id, { $set: { doctors: ids } });
  }

  console.log(`Seed complete: hospitals=${hospitals.length}, doctors=${doctors.length}`);
  await disconnectMongo();
}

main().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectMongo().catch(() => undefined);
  process.exit(1);
});

