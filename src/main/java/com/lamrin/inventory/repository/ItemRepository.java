package com.lamrin.inventory.repository;
import com.lamrin.inventory.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ItemRepository extends JpaRepository<Item, Long> {
    boolean existsBySku(String sku);
}
