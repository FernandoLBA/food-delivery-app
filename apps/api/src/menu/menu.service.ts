import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from '../db/schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdatecategoryDto } from './dto/update-category.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';

@Injectable()
export class MenuService {
  constructor(@Inject('DB') private db: NeonHttpDatabase<typeof schema>) {}

  /**
   *
   * @param ownerId
   * @returns
   */
  private async getRestaurantbyOwner(ownerId: string) {
    const [restaurant] = await this.db
      .select()
      .from(schema.restaurants)
      .where(eq(schema.restaurants.ownerId, ownerId));

    if (!restaurant) throw new NotFoundException('Create a restaurant first');

    return restaurant;
  }

  //* CATEGORIES
  /**
   *
   * @param ownerId
   * @param dto
   * @returns
   */
  async createCategory(ownerId: string, dto: CreateCategoryDto) {
    const restaurant = await this.getRestaurantbyOwner(ownerId);

    const [category] = await this.db
      .insert(schema.menuCategories)
      .values({ restaurantId: restaurant.id, name: dto.name })
      .returning();

    return category;
  }

  /**
   *
   * @param restaurantId
   * @returns
   */
  async getCategoriesByRestaurant(restaurantId: string) {
    return await this.db
      .select()
      .from(schema.menuCategories)
      .where(eq(schema.menuCategories.restaurantId, restaurantId));
  }

  /**
   *
   * @param id
   * @param ownerId
   * @param dto
   * @returns
   */
  async updateCategory(id: string, ownerId: string, dto: UpdatecategoryDto) {
    const restaurant = await this.getRestaurantbyOwner(ownerId);
    const category = await this.getCategoryById(id);

    if (category.restaurantId !== restaurant.id)
      throw new ForbiddenException(
        'This category does not belong to your restaurant',
      );

    const [updatedCategory] = await this.db
      .update(schema.menuCategories)
      .set({ name: dto.name })
      .where(eq(schema.menuCategories.id, id))
      .returning();

    return updatedCategory;
  }

  /**
   *
   * @param id
   * @param ownerId
   * @returns
   */
  async deleteCategory(id: string, ownerId: string) {
    const restaurant = await this.getRestaurantbyOwner(ownerId);
    const category = await this.getCategoryById(id);

    if (category.restaurantId !== restaurant.id)
      throw new ForbiddenException(
        'This category does not belong to this restaurant',
      );

    //? Cascade delete will remove all items in this category automatically
    await this.db
      .delete(schema.menuCategories)
      .where(eq(schema.menuCategories.id, id));

    return { message: 'Category deleted' };
  }

  /**
   *
   * @param id
   * @returns
   */
  private async getCategoryById(id: string) {
    const [category] = await this.db
      .select()
      .from(schema.menuCategories)
      .where(eq(schema.menuCategories.id, id));

    if (!category) throw new NotFoundException('Category not found');

    return category;
  }

  //* MENU ITEMS
  /**
   *
   * @param ownerId
   * @param dto
   */
  async createItem(ownerId: string, dto: CreateMenuItemDto) {
    const restaurant = await this.getRestaurantbyOwner(ownerId);

    await this.db
      .insert(schema.menuItems)
      .values({
        restaurantId: restaurant.id,
        categoryId: dto.categoryId,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        imageUrl: dto.imageUrl,
      })
      .returning();
  }

  /**
   *
   * @param restaurantId
   */
  async getItemsByRestaurant(restaurantId: string) {
    //? returns all items for a restaurant - groups them by category
    return await this.db
      .select()
      .from(schema.menuItems)
      .where(eq(schema.menuItems.restaurantId, restaurantId));
  }

  /**
   *
   * @param id
   * @param ownerId
   * @param dto
   * @returns
   */
  async updateItem(id: string, ownerId: string, dto: UpdateMenuItemDto) {
    const restaurant = await this.getRestaurantbyOwner(ownerId);
    const item = await this.getItemById(id);

    if (item.restaurantId !== restaurant.id)
      throw new ForbiddenException(
        'This item does not belong to your restaurant',
      );

    const [updatedItem] = await this.db
      .update(schema.menuItems)
      .set({
        ...dto,
        updatedAt: new Date(),
      })
      .where(eq(schema.menuItems.id, id))
      .returning();

    return updatedItem;
  }

  /**
   *
   * @param id
   * @param ownerId
   * @returns
   */
  async deleteItem(id: string, ownerId: string) {
    const restaurant = await this.getRestaurantbyOwner(ownerId);
    const item = await this.getItemById(id);

    if (item.restaurantId !== restaurant.id)
      throw new ForbiddenException(
        'This item does not belong to your restaurant',
      );

    await this.db.delete(schema.menuItems).where(eq(schema.menuItems.id, id));

    return { message: 'Item deleted' };
  }

  /**
   *
   * @param id
   * @returns
   */
  private async getItemById(id: string) {
    const [item] = await this.db
      .select()
      .from(schema.menuItems)
      .where(eq(schema.menuItems.id, id));

    if (!item) throw new NotFoundException('Item not found');

    return item;
  }
}
