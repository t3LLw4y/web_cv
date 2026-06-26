package org.t3llw4y.demo.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "career_tabs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class CareerTab {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String tabName;
    private Integer displayOrder;
    private Boolean isActive = true;

    @OneToMany(mappedBy = "careerTab", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Section> sections = new ArrayList<>();
}