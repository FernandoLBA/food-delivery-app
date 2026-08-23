import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from '../db/schema';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

@Injectable()
export class RestaurantsService {
  /**
   * Creates the service with the database connection.
   *
   * @param {NeonHttpDatabase<typeof schema>} db - The Drizzle database instance.
   */
  constructor(@Inject('DB') private db: NeonHttpDatabase<typeof schema>) {}

  /**
   * Creates a restaurant for an owner who does not already have one.
   *
   * @param {string} ownerId - The ID of the restaurant owner.
   * @param {CreateRestaurantDto} dto - The restaurant data to persist.
   * @returns {Promise<typeof schema.restaurants.$inferSelect>} The newly created restaurant.
   * @throws {ForbiddenException} If the owner already has a restaurant.
   */
  async create(
    ownerId: string,
    dto: CreateRestaurantDto,
  ): Promise<typeof schema.restaurants.$inferSelect> {
    const [existing] = await this.db
      .select()
      .from(schema.restaurants)
      .where(eq(schema.restaurants.ownerId, ownerId));

    if (existing) {
      throw new ForbiddenException('You already have a restaurant');
    }

    const [restaurant] = await this.db
      .insert(schema.restaurants)
      .values({
        ownerId,
        name: dto.name,
        description: dto.description,
        address: dto.address,
        cuisineType: dto.cuisineType,
        imageUrl: dto.imageUrl,
      })
      .returning();

    return restaurant;
  }

  /**
   * Finds the restaurant owned by a specific user.
   *
   * @param {string} ownerId - The ID of the restaurant owner.
   * @returns {Promise<typeof schema.restaurants.$inferSelect | null>} The owner's restaurant, or null if none exists.
   */
  async findMine(
    ownerId: string,
  ): Promise<typeof schema.restaurants.$inferSelect | null> {
    const [restaurant] = await this.db
      .select()
      .from(schema.restaurants)
      .where(eq(schema.restaurants.ownerId, ownerId));

    return restaurant ?? null;
  }

  /**
   * Finds a restaurant by its unique ID.
   *
   * @param {string} id - The unique ID of the restaurant.
   * @returns {Promise<typeof schema.restaurants.$inferSelect>} The requested restaurant.
   * @throws {NotFoundException} If no restaurant matches the provided ID.
   */
  async findById(id: string): Promise<typeof schema.restaurants.$inferSelect> {
    const [restaurant] = await this.db
      .select()
      .from(schema.restaurants)
      .where(eq(schema.restaurants.id, id));

    if (!restaurant) throw new NotFoundException('Restaurant not found');

    return restaurant;
  }

  /**
   * Retrieves all restaurants.
   *
   * @returns {Promise<Array<typeof schema.restaurants.$inferSelect>>} A list of all restaurants.
   */
  async findAll(): Promise<Array<typeof schema.restaurants.$inferSelect>> {
    return this.db.select().from(schema.restaurants);
  }

  /**
   * Updates a restaurant owned by the specified user.
   *
   * @param {string} id - The unique ID of the restaurant to update.
   * @param {string} ownerId - The ID of the user requesting the update.
   * @param {UpdateRestaurantDto} dto - The restaurant fields to update.
   * @returns {Promise<typeof schema.restaurants.$inferSelect>} The updated restaurant.
   * @throws {NotFoundException} If no restaurant matches the provided ID.
   * @throws {ForbiddenException} If the requesting user does not own the restaurant.
   */
  async update(
    id: string,
    ownerId: string,
    dto: UpdateRestaurantDto,
  ): Promise<typeof schema.restaurants.$inferSelect> {
    if (!id) throw new BadRequestException('You must provide a restaurant id');

    const [restaurant] = await this.db
      .select()
      .from(schema.restaurants)
      .where(eq(schema.restaurants.id, id));

    if (!restaurant) throw new NotFoundException('Restaurant not found');

    if (restaurant.ownerId !== ownerId)
      throw new ForbiddenException('You do not own this restaurant');

    const [updated] = await this.db
      .update(schema.restaurants)
      .set({
        ...dto,
        updatedAt: new Date(),
      })
      .where(eq(schema.restaurants.id, id))
      .returning();

    return updated;
  }
}
