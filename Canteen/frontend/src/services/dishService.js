import axiosClient from './axiosClient';

const dishService = {
    getAll: () => axiosClient.get('/dishes'),
    getById: (id) => axiosClient.get('/dishes/' + id),
    getByType: (type) => axiosClient.get('/dishes?type=' + type),
    create: (dishData) => axiosClient.post('/dishes', dishData),
    update: (id, dishData) => axiosClient.put('/dishes/' + id, dishData),
    delete: (id) => axiosClient.delete('/dishes/' + id),

    // getAllDishRecipes: () => axiosClient.get('/dish_recipes'),

    // getRecipesByDishId: (dishId) => axiosClient.get(`/dish_recipes?dish_id=${dishId}`)
};

export default dishService;