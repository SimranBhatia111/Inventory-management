package com.lamrin.inventory.controller;
import com.lamrin.inventory.entity.Item;
import com.lamrin.inventory.repository.ItemRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {
    private final ItemRepository repository;
    public ItemController(ItemRepository repository) { this.repository = repository; }

    @GetMapping
    public List<Item> getAll() { return repository.findAll(); }

    @GetMapping("/{id}")
    public Item getOne(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Item create(@Valid @RequestBody Item item) {
        if (repository.existsBySku(item.getSku()))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        item.setId(null);
        return repository.save(item);
    }

    @PutMapping("/{id}")
    public Item update(@PathVariable Long id, @Valid @RequestBody Item data) {
        Item item = repository.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
        boolean duplicate = repository.findAll().stream().anyMatch(other ->
            !other.getId().equals(id) && other.getSku().equalsIgnoreCase(data.getSku()));
        if (duplicate) throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        item.setName(data.getName());
        item.setSku(data.getSku());
        item.setCategory(data.getCategory());
        item.setQuantity(data.getQuantity());
        item.setPrice(data.getPrice());
        item.setSupplier(data.getSupplier());
        return repository.save(item);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        if (!repository.existsById(id))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found");
        repository.deleteById(id);
    }
}
