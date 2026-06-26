package org.t3llw4y.demo.controller;

import org.t3llw4y.demo.entity.CareerTab;
import org.t3llw4y.demo.entity.Content;
import org.t3llw4y.demo.entity.Profile;
import org.t3llw4y.demo.entity.Section;
import org.t3llw4y.demo.repository.CareerTabRepository;
import org.t3llw4y.demo.repository.ContentRepository;
import org.t3llw4y.demo.repository.ProfileRepository;
import org.t3llw4y.demo.repository.SectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/public")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class PublicApiController {

    private final ProfileRepository profileRepository;
    private final CareerTabRepository careerTabRepository;
    private final SectionRepository sectionRepository;
    private final ContentRepository contentRepository;

    @Value("${admin1.username:admin}") private String admin1User;
    @Value("${admin1.password:admin}") private String admin1Pass;
    @Value("${admin2.username:khoi}") private String admin2User;
    @Value("${admin2.password:khoi}") private String admin2Pass;

    // Bộ nhớ lưu trữ các Token hợp lệ đang hoạt động
    private final Set<String> activeTokens = ConcurrentHashMap.newKeySet();

    // Hàm kiểm tra bảo mật
    private boolean isUnauthorized(String token) {
        return token == null || !activeTokens.contains(token);
    }

    // ==========================================
    // API CÔNG KHAI (KHÔNG CẦN TOKEN)
    // ==========================================
    @GetMapping("/profile")
    public ResponseEntity<Profile> getProfile() {
        return profileRepository.findAll().stream().findFirst()
                .map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/tabs")
    public ResponseEntity<List<CareerTab>> getActiveTabs() {
        return ResponseEntity.ok(careerTabRepository.findByIsActiveTrueOrderByDisplayOrderAsc());
    }

    // ==========================================
    // API ĐĂNG NHẬP / ĐĂNG XUẤT
    // ==========================================
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload) {
        String username = payload.get("username");
        String password = payload.get("password");
        boolean isValid1 = admin1User.equals(username) && admin1Pass.equals(password);
        boolean isValid2 = admin2User.equals(username) && admin2Pass.equals(password);

        if (isValid1 || isValid2) {
            String token = UUID.randomUUID().toString();
            activeTokens.add(token);
            return ResponseEntity.ok(Map.of("success", true, "token", token));
        }
        return ResponseEntity.status(401).body(Map.of("success", false));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestHeader(value = "X-Admin-Token", required = false) String token) {
        if (token != null) activeTokens.remove(token); // Thu hồi Token
        return ResponseEntity.ok().build();
    }

    // ==========================================
    // API BẢO MẬT (BẮT BUỘC CÓ TOKEN MỚI ĐƯỢC CHẠY)
    // ==========================================
    @PutMapping("/profile/avatar")
    public ResponseEntity<?> updateAvatar(@RequestHeader(value = "X-Admin-Token", required = false) String token, @RequestBody Map<String, String> payload) {
        if (isUnauthorized(token)) return ResponseEntity.status(401).build();
        Profile p = profileRepository.findAll().stream().findFirst().orElse(new Profile());
        p.setAvatarUrl(payload.get("avatarUrl"));
        profileRepository.save(p);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/tabs/full")
    public ResponseEntity<?> createTabFull(@RequestHeader(value = "X-Admin-Token", required = false) String token, @RequestBody Map<String, Object> payload) {
        if (isUnauthorized(token)) return ResponseEntity.status(401).build();
        CareerTab tab = new CareerTab();
        tab.setTabName((String) payload.get("tabName"));
        tab.setDisplayOrder(99);
        tab.setIsActive(true);

        List<Map<String, Object>> sectionsData = (List<Map<String, Object>>) payload.get("sections");
        if (sectionsData != null) {
            int sOrder = 1;
            for (Map<String, Object> sData : sectionsData) {
                Section s = new Section();
                s.setSectionTitle((String) sData.get("sectionTitle"));
                s.setDisplayOrder(sOrder++);
                s.setCareerTab(tab);

                List<Map<String, String>> contentsData = (List<Map<String, String>>) sData.get("contents");
                if (contentsData != null) {
                    int cOrder = 1;
                    for (Map<String, String> cData : contentsData) {
                        Content c = new Content();
                        c.setTitle(cData.get("title"));
                        c.setSubtitle(cData.get("subtitle"));
                        c.setDescription(cData.get("description"));
                        c.setDisplayOrder(cOrder++);
                        c.setSection(s);
                        s.getContents().add(c);
                    }
                }
                tab.getSections().add(s);
            }
        }
        careerTabRepository.save(tab);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/sections/{id}/contents")
    public ResponseEntity<?> addContentToSection(@RequestHeader(value = "X-Admin-Token", required = false) String token, @PathVariable Long id, @RequestBody Map<String, String> payload) {
        if (isUnauthorized(token)) return ResponseEntity.status(401).build();
        return sectionRepository.findById(id).map(s -> {
            Content c = new Content();
            c.setTitle(payload.get("title"));
            c.setSubtitle(payload.get("subtitle"));
            c.setDescription(payload.get("description"));
            c.setSection(s);
            contentRepository.save(c);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/profile/info")
    public ResponseEntity<?> updateProfileText(@RequestHeader(value = "X-Admin-Token", required = false) String token, @RequestBody Map<String, String> payload) {
        if (isUnauthorized(token)) return ResponseEntity.status(401).build();
        Profile p = profileRepository.findAll().stream().findFirst().orElse(new Profile());
        p.setFullName(payload.get("fullName"));
        p.setTitle(payload.get("title"));
        p.setSummary(payload.get("summary"));
        p.setEducationInfo(payload.get("educationInfo"));
        p.setEmail(payload.get("email"));
        profileRepository.save(p);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/tabs/{id}")
    public ResponseEntity<?> updateTabName(@RequestHeader(value = "X-Admin-Token", required = false) String token, @PathVariable Long id, @RequestBody Map<String, String> payload) {
        if (isUnauthorized(token)) return ResponseEntity.status(401).build();
        careerTabRepository.findById(id).ifPresent(t -> {
            t.setTabName(payload.get("tabName"));
            careerTabRepository.save(t);
        });
        return ResponseEntity.ok().build();
    }

    @PutMapping("/sections/{id}")
    public ResponseEntity<?> updateSectionName(@RequestHeader(value = "X-Admin-Token", required = false) String token, @PathVariable Long id, @RequestBody Map<String, String> payload) {
        if (isUnauthorized(token)) return ResponseEntity.status(401).build();
        sectionRepository.findById(id).ifPresent(s -> {
            s.setSectionTitle(payload.get("sectionTitle"));
            sectionRepository.save(s);
        });
        return ResponseEntity.ok().build();
    }

    @PutMapping("/contents/{id}")
    public ResponseEntity<?> updateContent(@RequestHeader(value = "X-Admin-Token", required = false) String token, @PathVariable Long id, @RequestBody Map<String, String> payload) {
        if (isUnauthorized(token)) return ResponseEntity.status(401).build();
        contentRepository.findById(id).ifPresent(c -> {
            c.setTitle(payload.get("title"));
            c.setSubtitle(payload.get("subtitle"));
            c.setDescription(payload.get("description"));
            contentRepository.save(c);
        });
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/tabs/{id}")
    public ResponseEntity<?> deleteTab(@RequestHeader(value = "X-Admin-Token", required = false) String token, @PathVariable Long id) {
        if (isUnauthorized(token)) return ResponseEntity.status(401).build();
        careerTabRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/contents/{id}")
    public ResponseEntity<?> deleteContent(@RequestHeader(value = "X-Admin-Token", required = false) String token, @PathVariable Long id) {
        if (isUnauthorized(token)) return ResponseEntity.status(401).build();
        contentRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}