
package in.vk.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import in.vk.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}
