package org.t3llw4y.demo.repository;

import org.t3llw4y.demo.entity.CareerTab;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CareerTabRepository extends JpaRepository<CareerTab, Long> {
    List<CareerTab> findByIsActiveTrueOrderByDisplayOrderAsc();
}