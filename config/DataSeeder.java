package org.t3llw4y.demo.config;

import org.t3llw4y.demo.entity.CareerTab;
import org.t3llw4y.demo.entity.Content;
import org.t3llw4y.demo.entity.Profile;
import org.t3llw4y.demo.entity.Section;
import org.t3llw4y.demo.repository.CareerTabRepository;
import org.t3llw4y.demo.repository.ProfileRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(ProfileRepository profileRepo, CareerTabRepository tabRepo) {
        return args -> {
            if (profileRepo.count() == 0) {
                Profile myProfile = new Profile();
                myProfile.setFullName("Đào Hoàng Đức Khôi");
                myProfile.setTitle("Backend Developer & Data Analyst");
                myProfile.setEmail("baophuong311004@gmail.com");
                myProfile.setSummary("Sinh viên VKU. Đam mê xây dựng hệ thống mạng và tự động hóa.");
                myProfile.setAvatarUrl("https://via.placeholder.com/150");
                myProfile.setEducationInfo("- Đại học CNTT & TT Việt - Hàn (VKU)\n- Chuyên ngành: Kỹ thuật Máy tính\n- GPA: 3.8/4.0");
                profileRepo.save(myProfile);

                CareerTab backendTab = new CareerTab();
                backendTab.setTabName("Backend Java");
                backendTab.setDisplayOrder(1);
                backendTab.setIsActive(true);

                // 1. Skill
                Section s1 = new Section(); s1.setSectionTitle("Kỹ năng (Skill)"); s1.setDisplayOrder(1); s1.setCareerTab(backendTab);
                Content c1 = new Content(); c1.setTitle("Ngôn ngữ & Framework"); c1.setDescription("Java, Spring Boot, PostgreSQL."); c1.setSection(s1);
                s1.getContents().add(c1);

                // 2. Experience
                Section s2 = new Section(); s2.setSectionTitle("Kinh nghiệm (Experience)"); s2.setDisplayOrder(2); s2.setCareerTab(backendTab);
                Content c2 = new Content(); c2.setTitle("Freelance Backend Developer"); c2.setSubtitle("2024 - Nay"); c2.setDescription("Thiết kế API và quản trị server Proxmox."); c2.setSection(s2);
                s2.getContents().add(c2);

                // 3. Project
                Section s3 = new Section(); s3.setSectionTitle("Dự án (Project)"); s3.setDisplayOrder(3); s3.setCareerTab(backendTab);
                Content c3 = new Content(); c3.setTitle("Smart Portfolio"); c3.setDescription("Xây dựng web cá nhân có Hidden Admin."); c3.setSection(s3);
                s3.getContents().add(c3);

                backendTab.getSections().addAll(List.of(s1, s2, s3));
                tabRepo.save(backendTab);

                System.out.println(">>> Đã tạo dữ liệu mẫu với bố cục chuẩn!");
            }
        };
    }
}