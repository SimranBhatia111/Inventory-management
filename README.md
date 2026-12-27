# Inventory Management System

A basic full-stack Inventory Management System built with Java Spring Boot, Spring Data JPA, MySQL, HTML, CSS and JavaScript.

## Features
- Add, view, update and delete inventory items (CRUD).
- Store item name, SKU, category, quantity, price and supplier.
- Search by item name, SKU, category or supplier.
- Dashboard counts for products, stock units and low-stock items.
- REST API connected to MySQL.

## Technologies
- Java 21 and Spring Boot 3.4.5
- Spring Web and Spring Data JPA
- MySQL and Maven
- HTML, CSS and JavaScript

## Run in Eclipse
1. Extract this ZIP file.
2. In Eclipse select **File → Import → Maven → Existing Maven Projects**.
3. Select the extracted `InventoryManagementSystem` folder and finish the import.
4. Start MySQL Server.
5. Open `src/main/resources/application.properties` and configure your MySQL username/password. The defaults are `root` and a blank password; change them to match your setup. Never commit real credentials to a public GitHub repository.
6. Run `InventoryManagementApplication.java` as a Java application.
7. Open `http://localhost:8080`.

The application uses the `inventory_db` database and Hibernate creates/updates the `items` table.

## REST API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/items` | List all items |
| GET | `/api/items/{id}` | Get one item |
| POST | `/api/items` | Add an item |
| PUT | `/api/items/{id}` | Update an item |
| DELETE | `/api/items/{id}` | Delete an item |

SKU must be unique. Quantity and price cannot be negative. Items with 5 or fewer units are marked as low stock.

This is a beginner learning/demo project, not a production inventory system.
