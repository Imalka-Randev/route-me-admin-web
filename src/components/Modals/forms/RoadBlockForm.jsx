import React from 'react';
import { Form, Input, Select, Checkbox, Row, Col } from 'antd';

const { Option } = Select;
const { TextArea } = Input;

const RoadBlockForm = () => {
    return (
        <>
            <Form.Item
                name="reason"
                label="Reason"
                rules={[{ required: true, message: 'Please select a reason!' }]}
            >
                <Select placeholder="Select Reason">
                    <Option value="Construction">Construction</Option>
                    <Option value="Accident">Accident</Option>
                    <Option value="Protest">Protest</Option>
                    <Option value="Flooding">Flooding</Option>
                    <Option value="Fallen Tree">Fallen Tree</Option>
                    <Option value="Other">Other</Option>
                </Select>
            </Form.Item>

            <Form.Item
                name="description"
                label="Description"
                rules={[{ required: true, message: 'Please describe the situation!' }]}
            >
                <TextArea rows={3} placeholder="Describe the blockage..." />
            </Form.Item>

            <Form.Item
                name="affectedVehicles"
                label="Affected Vehicles"
                initialValue={['car', 'heavy', 'bus', 'walk']}
                rules={[{ required: true, message: 'Please select at least one vehicle type!' }]}
            >
                <Checkbox.Group style={{ width: '100%' }}>
                    <Row>
                        <Col span={12}>
                            <Checkbox value="car">🚗 Car</Checkbox>
                        </Col>
                        <Col span={12}>
                            <Checkbox value="heavy">🚛 Heavy</Checkbox>
                        </Col>
                        <Col span={12}>
                            <Checkbox value="bus">🚌 Bus</Checkbox>
                        </Col>
                        <Col span={12}>
                            <Checkbox value="walk">🚶 Walk</Checkbox>
                        </Col>
                    </Row>
                </Checkbox.Group>
            </Form.Item>

            <Form.Item
                name="severity"
                label="Severity"
                initialValue="high"
            >
                <Select>
                    <Option value="low">Low (Passable with caution)</Option>
                    <Option value="medium">Medium (Delays expected)</Option>
                    <Option value="high">High (Totally blocked)</Option>
                </Select>
            </Form.Item>

            <Form.Item
                name="duration"
                label="Estimated Duration"
                initialValue=""
                rules={[{ required: true, message: 'Please enter duration!' }]}
            >
                <Input placeholder="e.g. 30 mins, 2 hours, 1 day" />
            </Form.Item>
        </>
    );
};

export default RoadBlockForm;
