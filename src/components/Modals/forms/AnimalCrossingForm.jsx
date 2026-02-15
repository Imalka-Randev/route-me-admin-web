import React from 'react';
import { Form, Select, TimePicker, Slider } from 'antd';

const { Option } = Select;
const { RangePicker } = TimePicker;

const AnimalCrossingForm = () => {
    return (
        <>
            <Form.Item
                name="animalType"
                label="Animal Type"
                rules={[{ required: true, message: 'Please select animal type!' }]}
            >
                <Select placeholder="Select Animal">
                    <Option value="elephant">🐘 Elephant</Option>
                    <Option value="leopard">🐆 Leopard</Option>
                    <Option value="deer">🦌 Deer</Option>
                    <Option value="peacock">🦚 Peacock</Option>
                    <Option value="boar">🐗 Wild Boar</Option>
                </Select>
            </Form.Item>

            <Form.Item
                name="timeRange"
                label="Active Hours (Optional)"
            >
                <RangePicker format="HH:mm" />
            </Form.Item>

            <Form.Item
                name="sensitivity"
                label="Sensitivity"
                initialValue="medium"
            >
                <Select>
                    <Option value="low">Low</Option>
                    <Option value="medium">Medium</Option>
                    <Option value="high">High</Option>
                </Select>
            </Form.Item>
        </>
    );
};

export default AnimalCrossingForm;
