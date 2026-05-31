'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Post extends Model {
    static associate(models) {
      Post.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      Post.hasMany(models.PostImage, { foreignKey: 'postId', as: 'images', onDelete: 'CASCADE' });
      Post.hasMany(models.Comment, { foreignKey: 'postId', as: 'comments', onDelete: 'CASCADE' });
      Post.belongsToMany(models.Tag, {
        through: 'post_tags',
        foreignKey: 'postId',
        otherKey: 'tagId',
        as: 'tags',
      });
    }
  }
  Post.init({
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    postDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  }, {
    sequelize,
    modelName: 'Post',
    tableName: 'post',
  });

  return Post;
};
