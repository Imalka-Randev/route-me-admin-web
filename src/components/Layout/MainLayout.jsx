import React from 'react';
import { Layout, Typography, List, Button, Tag, Tabs } from 'antd';
import { DeleteOutlined, ZoomInOutlined, CheckCircleOutlined, UserOutlined, EditOutlined } from '@ant-design/icons';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

const MainLayout = ({ children, incidents, onDeleteIncident, onZoomToIncident, onEditIncident }) => {
    const items = [
        {
            key: '1',
            label: 'Active',
            children: (
                <div style={{ height: 'calc(100vh - 120px)', overflowY: 'auto' }}>
                    <List
                        dataSource={incidents}
                        renderItem={(item) => (
                            <List.Item
                                actions={[
                                    <Button
                                        type="text"
                                        icon={<ZoomInOutlined style={{ fontSize: '18px', color: '#3498db' }} />}
                                        onClick={() => onZoomToIncident(item)}
                                        title="Zoom to location"
                                    />,
                                    <Button
                                        type="text"
                                        icon={<EditOutlined style={{ fontSize: '18px', color: '#f39c12' }} />}
                                        onClick={() => onEditIncident(item)}
                                        title="Edit Incident"
                                    />,
                                    <Button
                                        type="text"
                                        danger
                                        icon={<DeleteOutlined />}
                                        onClick={() => onDeleteIncident(item.id)}
                                    />
                                ]}
                                style={{
                                    backgroundColor: '#1f1f1f',
                                    marginBottom: '8px',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: '1px solid #303030'
                                }}
                            >
                                <List.Item.Meta
                                    title={<span style={{ color: 'white' }}>{item.type}</span>}
                                    description={
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            <Text type="secondary" style={{ fontSize: '12px' }}>{item.reason}</Text>
                                            <Tag color={(item.severity || item.sensitivity) === 'high' ? 'red' : 'orange'} style={{ width: 'fit-content' }}>
                                                {(item.severity || item.sensitivity) ? (item.severity || item.sensitivity).toUpperCase() : 'UNKNOWN'}
                                            </Tag>
                                        </div>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                </div>
            ),
        },
        {
            key: '2',
            label: 'Reported',
            children: (
                <div style={{ height: 'calc(100vh - 120px)', overflowY: 'auto' }}>

                    <List
                        dataSource={[
                            { id: 'r1', type: 'Utility Work', location: 'Colombo-Anuradhapura Rd', description: 'Water pipe repair causing flood', time: '10m ago', source: 'authority', verifiedBy: 'NWSDB' },
                            { id: 'r2', type: 'Event Block', location: 'Kandy Lake Round', description: 'Regional religious procession', time: '25m ago', source: 'authority', verifiedBy: 'Police' },
                            { id: 'r3', type: 'Accident', location: 'Galle Road, Bambalapitiya', description: 'Bus and Tuk-tuk collision', time: '40m ago', source: 'community', score: 85 },
                            { id: 'r4', type: 'Road Damage', location: 'Negombo Road', description: 'Large pothole causing traffic', time: '1h ago', source: 'community', score: 92 },
                            { id: 'r5', type: 'Tree Fallen', location: 'Horton Plains', description: 'Tree blocking main path', time: '1h 20m ago', source: 'community', score: 78 },
                            { id: 'r6', type: 'Protest', location: 'Town Hall, Colombo', description: 'Public gathering blocking entrance', time: '2h ago', source: 'community', score: 60 },
                            { id: 'r7', type: 'Construction', location: 'Marine Drive', description: 'Bridge maintenance work', time: '3h ago', source: 'authority', verifiedBy: 'RDA' },
                            { id: 'r8', type: 'Flood', location: 'Ratnapura Town', description: 'Rising water levels on main street', time: '4h ago', source: 'authority', verifiedBy: 'DMC' },
                            { id: 'r9', type: 'Landslide', location: 'Ella-Wellawaya Rd', description: 'Minor earth slip', time: '5h ago', source: 'authority', verifiedBy: 'NBRO' },
                            { id: 'r10', type: 'Traffic Light Failure', location: 'Nugegoda Junction', description: 'Signals stuck on red', time: '6h ago', source: 'community', score: 45 },
                        ]}
                        renderItem={(item) => (
                            <List.Item
                                actions={[
                                    <Button type="link" size="small" style={{ color: '#2ecc71' }}>
                                        {item.source === 'authority' ? 'Details' : 'Verify'}
                                    </Button>
                                ]}
                                style={{
                                    backgroundColor: '#2d2d2d',
                                    marginBottom: '8px',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: item.source === 'authority' ? '1px solid #27ae60' : '1px dashed #555'
                                }}
                            >
                                <List.Item.Meta
                                    title={
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ color: '#bdc3c7', fontSize: '14px' }}>{item.type}</span>
                                            {item.source === 'authority' ? (
                                                <Tag color="green" style={{ margin: 0, fontSize: '10px' }}>
                                                    <CheckCircleOutlined /> {item.verifiedBy}
                                                </Tag>
                                            ) : (
                                                <Tag color="blue" style={{ margin: 0, fontSize: '10px' }}>
                                                    <UserOutlined /> {item.score}%
                                                </Tag>
                                            )}
                                        </div>
                                    }
                                    description={
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px' }}>
                                            <Text type="secondary" style={{ fontSize: '11px', color: '#95a5a6' }}>📍 {item.location}</Text>
                                            <Text type="secondary" style={{ fontSize: '11px', color: '#7f8c8d' }}>{item.description}</Text>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                                                <Text type="secondary" style={{ fontSize: '10px', color: '#555' }}>🕒 {item.time}</Text>
                                                {item.source === 'community' && (
                                                    <Text type="secondary" style={{ fontSize: '10px', color: item.score > 80 ? '#2ecc71' : '#f1c40f' }}>
                                                        Confidence: {item.score > 80 ? 'High' : 'Medium'}
                                                    </Text>
                                                )}
                                            </div>
                                        </div>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                </div>
            ),
        }
    ];

    return (
        <Layout style={{ height: '100vh', overflow: 'hidden' }}>
            <Header style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 24px',
                borderBottom: '1px solid #303030'
            }}>
                <Title level={4} style={{ color: 'white', margin: 0 }}>
                    Smart Dynamic Navigation System - Authority Portal
                </Title>
                <Tag color="success">● Online/Live</Tag>
            </Header>
            <Layout>
                <Content style={{ position: 'relative' }}>
                    {children}
                </Content>
                <Sider
                    width={350}
                    theme="dark"
                    style={{
                        borderLeft: '1px solid #303030',
                        overflow: 'hidden'
                    }}
                >
                    <div style={{ padding: '0 16px', height: '100%' }}>
                        <Tabs defaultActiveKey="1" items={items} />
                    </div>
                </Sider>
            </Layout>
        </Layout>
    );
};

export default MainLayout;
