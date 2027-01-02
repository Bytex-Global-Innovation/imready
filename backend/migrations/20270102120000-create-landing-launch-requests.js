'use strict';

const TABLE = 'landing_launch_requests';

async function exists(queryInterface) {
  const tables = await queryInterface.showAllTables();
  return tables.map((t) => String(t).toLowerCase()).includes(TABLE);
}

module.exports = {
  async up(queryInterface, Sequelize) {
    if (await exists(queryInterface)) return;

    await queryInterface.createTable(TABLE, {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      uuid: { type: Sequelize.STRING(36), allowNull: false, unique: true },
      name: { type: Sequelize.STRING(120), allowNull: false },
      phone: { type: Sequelize.STRING(40), allowNull: false },
      company: { type: Sequelize.STRING(200), allowNull: false },
      solution_type: { type: Sequelize.STRING(60), allowNull: false },
      problem: { type: Sequelize.TEXT, allowNull: false },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal(
          'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
        ),
      },
    });
  },

  async down(queryInterface) {
    if (await exists(queryInterface)) await queryInterface.dropTable(TABLE);
  },
};
