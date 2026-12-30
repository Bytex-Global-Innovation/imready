'use strict';

/** "I'm a..." and "I want to..." from step 1. Null on earlier signups. */
const TABLE = 'landing_share_problems';
const COLUMNS = ['persona', 'goal'];

module.exports = {
  async up(queryInterface, Sequelize) {
    const existing = await queryInterface.describeTable(TABLE);
    for (const name of COLUMNS) {
      if (!existing[name]) {
        await queryInterface.addColumn(TABLE, name, {
          type: Sequelize.STRING(40),
          allowNull: true,
        });
      }
    }
  },

  async down(queryInterface) {
    const existing = await queryInterface.describeTable(TABLE);
    for (const name of COLUMNS) {
      if (existing[name]) await queryInterface.removeColumn(TABLE, name);
    }
  },
};
