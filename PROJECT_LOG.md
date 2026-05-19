# Project Log: UTTGO

บันทึกการพัฒนาและเปลี่ยนแปลงของโปรเจกต์ UTTGO

## [2026-05-17]
- เริ่มต้นสร้างไฟล์ `PROJECT_LOG.md` เพื่อติดตามความคืบหน้าของโปรเจกต์
- **Cleanup**: ลบไฟล์และโฟลเดอร์ที่ไม่ได้ใช้งานเพื่อให้โปรเจกต์สะอาดขึ้น:
    - ลบ `index_old.php` (ไฟล์สำรองที่ซ้ำซ้อน)
    - ลบไฟล์ Debug และ Script ย้ายข้อมูลเก่าใน `_adminarea_` (เช่น `debug_*.php`, `dump_cols.php`, `add_slug_column.php`)
    - ลบไฟล์ build เก่าในโฟลเดอร์ `assets` (เก็บไว้เฉพาะไฟล์ที่ `index.html` ใช้งานปัจจุบัน)
    - ลบ `icons.svg` ที่ไม่ได้ถูกอ้างอิงใช้งาน
    - ลบ `robots.txt.txt` (ไฟล์ชื่อซ้ำซ้อน)
- **Cleanup**: ลบโฟลเดอร์ `_adminarea_` (Legacy Admin Panel) ออกจากโปรเจกต์:
    - ย้ายไฟล์การตั้งค่าฐานข้อมูลและฟังก์ชันสำคัญ (`config.php`, `post_functions.php`) ไปไว้ที่ `includes/db/` เพื่อแยกส่วน Logic ออกจาก UI เก่า
    - อัปเดต Path การเรียกใช้งานไฟล์ Config ในทุกส่วนของระบบ (Root PHP, API)
    - ปรับปรุง `.htaccess` และ `config.php` ให้รองรับระบบ Admin ใหม่ (React)
    - ลบไฟล์และโฟลเดอร์เก่าอื่นๆ ที่เหลืออยู่
- **Performance Optimization**: ปรับปรุงระบบการโหลดรูปภาพ (Lazy Loading):
    - เพิ่ม `loading="lazy"` และ `decoding="async"` ให้กับรูปภาพในหน้าเนื้อหา (Detail Pages) ทั้งสถานที่และบทความ
    - เพิ่ม `loading="lazy"` ในหน้ายอดนิยม (Popular Page)
    - เพิ่ม `decoding="async"` ให้กับ Card ต่างๆ (PostCard, BlogCard) เพื่อช่วยให้เบราว์เซอร์ประมวลผลรูปภาพได้เร็วขึ้น
- **Design & UX Upgrade**: ปรับปรุงระบบ Loading ให้เป็นแบบสมัยใหม่ (React Loading):
    - สร้างระบบ **Skeleton Loading** (Ghost loading) เพื่อแสดงโครงสร้างหน้าเว็บขณะโหลดข้อมูล ช่วยให้ UX ดูพรีเมียมขึ้น
    - ใช้งาน Skeleton ในหน้าหลัก (HomePage), หน้าบทความ (BlogsPage), หน้ารายการ (ListingsPage) และหน้ายอดนิยม (PopularPage)
    - อัปเกรด **Spinner** เดิมให้เป็นแบบ Double Ring พร้อมเอฟเฟกต์ Glow และ Pulse เพื่อความสวยงามในหน้าอื่นๆ
    - ปรับปรุงการตอบสนองของหน้าเว็บขณะสลับพื้นที่ (Amphoe) ให้ดูสมูทขึ้น
- **New Feature**: เพิ่มฟีเจอร์ "เวลาเปิด-ปิด" (Opening Hours) สำหรับสถานที่:
    - เพิ่มคอลัมน์ `post_hours` ในฐานข้อมูล `uttguide_listings`
    - อัปเดต API ทั้งส่วนของหลังบ้าน (Admin) และหน้าบ้าน (Public) ให้รองรับการบันทึกและแสดงผล
    - เพิ่มช่องกรอกข้อมูล "เวลาเปิด-ปิด" ในระบบจัดการหลังบ้าน (Admin Panel)
    - แสดงผลเวลาเปิด-ปิดในหน้าแสดงรายละเอียดสถานที่ (Listing Detail Page)
- **UI/UX Redesign**: ออกแบบหน้าแสดงรายละเอียดสถานที่ (**Listing Detail Page**) ใหม่ทั้งหมด:
    *   **Hero Section**: เพิ่มภาพหน้าปกขนาดใหญ่แบบเต็มความกว้างพร้อมเอฟเฟกต์ไล่เฉดสี (Immersive Hero)
    *   **Immersive Layout**: ปรับปรุงเลย์เอาต์เป็นแบบ 2 คอลัมน์ โดยแยกส่วนเนื้อหาหลักและแถบข้อมูลติดต่อด้านข้าง (Sidebar)
    *   **Premium Aesthetics**: ใช้ดีไซน์แบบทันสมัย (Modern Card, Glassmorphism) พร้อมไอคอนที่สื่อความหมายชัดเจน
    *   **Interactive Sidebar**: ปรับปรุงส่วนข้อมูลติดต่อให้เป็นระเบียบและน่าใช้งานมากขึ้น
    *   **Enhanced Typography**: ปรับปรุงขนาดฟอนต์และระยะห่างเพื่อให้สบายน่าอ่านมากขึ้น

---

## ประวัติการดำเนินการล่าสุด (สรุปจากประวัติ)
- **Oil Price Dashboard**: พัฒนาระบบแสดงราคาน้ำมันบางจาก เชื่อมต่อ API ใหม่ และปรับปรุง UI
- **Security Hardening**: ปรับปรุงความปลอดภัย ป้องกัน XSS และการอัปโหลดไฟล์
- **SEO & Performance**: เพิ่มประสิทธิภาพการโหลด Thumbnail (Lazy Loading) และปรับปรุง SEO
- **Tailwind CSS Migration**: เปลี่ยนจาก Bootstrap เป็น Tailwind CSS เพื่อดีไซน์ที่ทันสมัยขึ้น
- **Weather Radar**: รวมระบบเรดาร์ตรวจอากาศสำหรับจังหวัดอุตรดิตถ์
- **Lottery Dashboard**: ปรับปรุงหน้าแสดงผลสลากกินแบ่งรัฐบาลและระบบเลือกงวด
- **AQI Dashboard**: เปลี่ยนไปใช้ข้อมูลจาก AQICN API สำหรับการตรวจวัดคุณภาพอากาศ
