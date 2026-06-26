package org.t3llw4y.demo.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "profile")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Profile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fullName;
    private String title;
    private String email;
    private String phone;
    private String address;
    private String githubUrl;
    private String linkedinUrl;

    @Column(columnDefinition = "TEXT")
    private String summary;

    // Sử dụng TEXT để chứa được chuỗi ảnh Base64 rất dài khi tải lên
    @Column(columnDefinition = "TEXT")
    private String avatarUrl;

    @Column(columnDefinition = "TEXT")
    private String educationInfo;
}