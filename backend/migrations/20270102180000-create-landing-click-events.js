'use strict';

const TABLE = 'landing_click_events';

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
      event: { type: Sequelize.STRING(40), allowNull: false },
      placement: { type: Sequelize.STRING(40), allowNull: false },
      visitor_id: { type: Sequelize.STRING(36), allowNull: false },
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
    await queryInterface.addIndex(TABLE, ['created_at'], {
      name: 'landing_click_events_created_at_idx',
    });
  },

  async down(queryInterface) {
    if (await exists(queryInterface)) await queryInterface.dropTable(TABLE);
  },
};
